import { useEffect, useMemo, useRef, useState } from 'react';

import { Icon } from '../Icon';
import { Share } from '../Share';
import { TidyControl } from '../Tidy';
import { JsonMergeEditor, type MergeHandle } from '../JsonMergeEditor';
import type { Marker } from '../JsonEditor';
import { Button, FileButton, Select, Status, Strike, Toggle } from '../ui';
import { useDebounced, usePersistentState, readFileAsText } from '../../lib/hooks';
import { useJsonWorker } from '../../lib/useJsonWorker';
import { useTidy, type Tidy } from '../../lib/useTidy';
import { editorOffsets, formatBytes, positionToOffset, toLineFeeds, type JsonError } from '../../lib/json/types';
import { errorText } from '../../lib/json/notice';
import type { IndentStyle } from '../../lib/json/format';
import type { ChangeKind, DiffResult } from '../../lib/json/diff';
import { SAMPLE_DIFF_LEFT, SAMPLE_DIFF_RIGHT } from '../../lib/json/samples';
import { fill, parseRich, plural } from '../../lib/i18n/format';
import type { IslandStrings } from '../../lib/i18n/ui/en';

type Side = 'left' | 'right';
type SideError = { side: Side; error: JsonError } | null;

/** Renders the `**bold**` a couple of these strings carry. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {parseRich(text).map((token, index) =>
        token.t === 'strong' ? (
          <strong key={index} className="text-chalk">
            {token.v}
          </strong>
        ) : (
          <span key={index}>{token.v}</span>
        ),
      )}
    </>
  );
}

/**
 * The comparator: two live documents with the difference drawn between them.
 * One surface, not three — both sides stay editable, the seam copies a block
 * either way, and the toolbar re-indents, sorts and strips either document.
 *
 * Two comparisons run at once, and their disagreement is the point:
 *
 * - **The editor's** is textual. It is what you see, navigate, and what the
 *   seam control acts on, since a copied block is a run of characters.
 * - **The worker's** is structural. It parses both sides, so reordered keys and
 *   different indentation are not differences. It owns the counts and verdict.
 *
 * When the text differs but the data does not, the toolbar says so and offers
 * the action that resolves it.
 */
export default function JsonDiff({
  lang,
  strings,
}: {
  lang: string;
  strings: IslandStrings;
}) {
  const s = strings.diff;
  const f = strings.formatter;
  const c = strings.common;

  const [left, setLeft, leftReady] = usePersistentState('utildock:json-diff:left', '');
  const [right, setRight, rightReady] = usePersistentState('utildock:json-diff:right', '');

  /* Tidy settings live here rather than borrowing the formatter's storage
     keys: someone who likes tabs when formatting one document does not
     necessarily want tabs when lining two up. */
  const [indent, setIndent] = usePersistentState<IndentStyle>('utildock:json-diff:indent', '2');
  const [sortKeys, setSortKeys] = usePersistentState('utildock:json-diff:sort', false);
  const [removeNulls, setRemoveNulls] = usePersistentState('utildock:json-diff:nulls', false);
  const [autoTidy, setAutoTidy] = usePersistentState('utildock:json-diff:autotidy', true);
  const [collapseIdentical, setCollapseIdentical] = usePersistentState(
    'utildock:json-diff:collapse',
    true,
  );
  const [result, setResult] = useState<DiffResult | null>(null);
  const [sideError, setSideError] = useState<SideError>(null);
  const [repeats, setRepeats] = useState({ left: 0, right: 0 });

  const merge = useRef<MergeHandle>(null);
  const run = useJsonWorker();
  const debouncedLeft = useDebounced(left, 220);
  const debouncedRight = useDebounced(right, 220);

  // --- Tidy ---------------------------------------------------------------

  /* Comments always go: they are not part of the comparison, and would only
     show up as noise between the two sides. */
  const options = { indent, sortKeys, removeNulls, strict: true };
  const leftTidy = useTidy({
    text: left,
    setText: setLeft,
    view: () => merge.current?.view('left'),
    run,
    lane: 'left',
    auto: autoTidy,
    options,
  });
  const rightTidy = useTidy({
    text: right,
    setText: setRight,
    view: () => merge.current?.view('right'),
    run,
    lane: 'right',
    auto: autoTidy,
    options,
  });
  const tidyOf = { left: leftTidy, right: rightTidy };

  const tidyBoth = (force?: { sortKeys: boolean }) => {
    void leftTidy.tidy({ quiet: true, options: force });
    void rightTidy.tidy({ quiet: true, options: force });
  };

  /**
   * Resolve a formatting-only difference. Tidying alone will not: two documents
   * can be indented identically and still order their keys differently, which
   * is most of what puts this state on screen. So sorting goes on — and stays
   * visibly on, rather than firing once and being undone by the next Tidy.
   */
  const alignSides = () => {
    setSortKeys(true);
    tidyBoth({ sortKeys: true });
  };

  // --- The structural verdict ---------------------------------------------

  useEffect(() => {
    if (!debouncedLeft.trim() && !debouncedRight.trim()) {
      setResult(null);
      setSideError(null);
      setRepeats({ left: 0, right: 0 });
      return;
    }
    void run({ op: 'diff', left: debouncedLeft, right: debouncedRight }).then((response) => {
      if (response.ok) {
        setResult(response.result);
        setSideError(null);
        setRepeats(response.repeats);
      } else {
        setResult(null);
        setSideError({ side: response.side, error: response.error });
        setRepeats({ left: 0, right: 0 });
      }
    });
  }, [debouncedLeft, debouncedRight, run]);

  const leftMarkers = useMarkers(sideError, 'left', left);
  const rightMarkers = useMarkers(sideError, 'right', right);

  // --- Actions ------------------------------------------------------------

  const loadSample = () => {
    leftTidy.change(SAMPLE_DIFF_LEFT);
    rightTidy.change(SAMPLE_DIFF_RIGHT);
  };

  const swap = () => {
    leftTidy.replace(right);
    rightTidy.replace(left);
  };

  /* One frame, two documents: a dropped file belongs to whichever half it
     landed on. Anything else would make the visitor guess. */
  const frame = useRef<HTMLElement>(null);
  const [dropSide, setDropSide] = useState<Side | null>(null);

  const sideAt = (clientX: number): Side => {
    const box = frame.current?.getBoundingClientRect();
    if (!box) return 'left';
    return clientX < box.left + box.width / 2 ? 'left' : 'right';
  };

  const dropHandlers = {
    onDragOver: (event: React.DragEvent) => {
      if (!event.dataTransfer.types.includes('Files')) return;
      event.preventDefault();
      setDropSide(sideAt(event.clientX));
    },
    onDragLeave: (event: React.DragEvent) => {
      if (frame.current?.contains(event.relatedTarget as Node)) return;
      setDropSide(null);
    },
    /* Before the editor sees it, or CodeMirror inserts the file as well. */
    onDropCapture: (event: React.DragEvent) => {
      const file = event.dataTransfer.files[0];
      const side = sideAt(event.clientX);
      setDropSide(null);
      if (!file) return;
      event.preventDefault();
      event.stopPropagation();
      void readFileAsText(file).then(tidyOf[side].load);
    },
  };

  const isEmpty = !left.trim() && !right.trim();
  const bothPresent = Boolean(left.trim() && right.trim());
  const hasChanges = Boolean(result && !result.identical);
  /* Structurally the same document, written down two different ways. The text
     diff is showing chunks; the data has nothing to report. */
  const formattingOnly = Boolean(result?.identical) && toLineFeeds(left) !== toLineFeeds(right);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border border-scribe-strong bg-bench px-3 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button icon="sparkle" onClick={loadSample} title={c.sampleTitle}>
            {c.sample}
          </Button>
          <Button icon="convert" onClick={swap} disabled={isEmpty} title={s.swapTitle}>
            {s.swap}
          </Button>
          <Button
            icon="braces"
            onClick={() => tidyBoth()}
            disabled={isEmpty}
            title={s.tidyTitle}
          >
            {c.tidy}
          </Button>
          <Share
            current={{ a: left, b: right }}
            onLoad={(d) => {
              leftTidy.replace(d.a);
              rightTidy.replace(d.b ?? '');
            }}
            ready={leftReady && rightReady}
            strings={strings}
          />
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Select
            label={f.indent}
            value={indent}
            onChange={(event) => setIndent(event.target.value as IndentStyle)}
          >
            <option value="2">{fill(f.spaces, { count: 2 })}</option>
            <option value="3">{fill(f.spaces, { count: 3 })}</option>
            <option value="4">{fill(f.spaces, { count: 4 })}</option>
            <option value="tab">{f.tab}</option>
          </Select>
          <Toggle checked={sortKeys} onChange={setSortKeys} title={f.sortKeysTitle}>
            {f.sortKeys}
          </Toggle>
          <Toggle checked={removeNulls} onChange={setRemoveNulls} title={c.removeNullsTitle}>
            {c.removeNulls}
          </Toggle>
        </div>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-1.5">
          {hasChanges && (
            <div className="flex items-center gap-1">
              <Tally kind="removed" count={result!.counts.removed} strings={s} />
              <Tally kind="added" count={result!.counts.added} strings={s} />
              <Tally kind="changed" count={result!.counts.changed} strings={s} />
              <Tally kind="moved" count={result!.counts.moved} strings={s} />
            </div>
          )}

          <div className="flex items-center gap-0.5 border border-scribe-strong">
            <button
              type="button"
              onClick={() => merge.current?.step(-1)}
              disabled={!bothPresent}
              title={s.prevTitle}
              aria-label={s.prev}
              className="grid size-6 place-items-center text-temper hover:bg-anvil-lit hover:text-chalk disabled:pointer-events-none disabled:opacity-40"
            >
              <Icon name="chevron-up" size={13} strokeWidth={2.5} />
            </button>
            <button
              type="button"
              onClick={() => merge.current?.step(1)}
              disabled={!bothPresent}
              title={s.nextTitle}
              aria-label={s.next}
              className="grid size-6 place-items-center text-temper hover:bg-anvil-lit hover:text-chalk disabled:pointer-events-none disabled:opacity-40"
            >
              <Icon name="chevron-down" size={13} strokeWidth={2.5} />
            </button>
          </div>

          <Button
            onClick={() => setCollapseIdentical(!collapseIdentical)}
            title={collapseIdentical ? s.showAllTitle : s.foldSameTitle}
          >
            {collapseIdentical ? s.showAll : s.foldSame}
          </Button>
        </div>
      </div>

      {/* Capped measure with a non-wrapping sibling action, not a `flex-wrap`
          row: German and Russian run half again the English, and wrapping put
          the button on a row of its own where it read as unrelated. */}
      {formattingOnly && (
        <div className="flex flex-col gap-2 border border-sound/40 bg-sound/8 px-3 py-2 sm:flex-row sm:items-center sm:gap-4">
          <span className="min-w-0 max-w-prose">
            <Status tone="ok">{result?.spelling ? s.spellingOnly : s.formattingOnly}</Status>
          </span>
          {/* Lining them up again would change nothing. */}
          {!result?.spelling && (
            <Button
              icon="braces"
              className="shrink-0 self-start sm:ml-auto sm:self-auto"
              onClick={alignSides}
              title={s.alignSidesTitle}
            >
              {s.alignSides}
            </Button>
          )}
        </div>
      )}

      <section
        ref={frame}
        {...dropHandlers}
        className={`flex min-h-0 flex-col overflow-hidden border bg-anvil transition-colors lg:h-[calc(100vh-17rem)] lg:min-h-[440px] ${
          dropSide ? 'border-cherry' : 'border-scribe-strong'
        }`}
      >
        {/* The header splits at 50%, which is exactly where the seam between
            the two editors falls — so each title sits over its own document. */}
        <header className="grid shrink-0 grid-cols-2 border-b border-scribe bg-bench">
          <SideHeader
            title={s.firstTitle}
            text={left}
            onFile={leftTidy.load}
            onClear={() => leftTidy.replace('')}
            strings={strings}
          />
          <SideHeader
            title={s.secondTitle}
            text={right}
            onFile={rightTidy.load}
            onClear={() => rightTidy.replace('')}
            strings={strings}
            divided
          />
        </header>

        <div className="relative min-h-0 flex-1 overflow-hidden">
          <Strike on={leftTidy.landed} className="left-0 right-1/2" />
          <Strike on={rightTidy.landed} className="left-1/2 right-0" />
          <JsonMergeEditor
            handleRef={merge}
            left={left}
            right={right}
            onLeftChange={leftTidy.change}
            onRightChange={rightTidy.change}
            onWholePaste={(side, text) => tidyOf[side].pasted(text)}
            leftLabel={s.firstLabel}
            rightLabel={s.secondLabel}
            leftPlaceholder={s.firstPlaceholder}
            rightPlaceholder={s.secondPlaceholder}
            leftMarkers={leftMarkers}
            rightMarkers={rightMarkers}
            collapseIdentical={collapseIdentical}
            applyIntoRight={s.applyRightTitle}
            applyIntoLeft={s.applyLeftTitle}
          />

          {dropSide && (
            <div
              className={`ud-legend pointer-events-none absolute inset-y-0 grid place-items-center bg-ground/85 text-cherry ${
                dropSide === 'left' ? 'left-0 right-1/2' : 'left-1/2 right-0'
              }`}
            >
              {c.dropHere}
            </div>
          )}
        </div>

        <footer className="ud-legend grid shrink-0 grid-cols-2 border-t border-scribe bg-bench">
          <SideFooter
            title={s.firstTitle}
            text={left}
            error={leftTidy.error ?? (sideError?.side === 'left' ? sideError.error : null)}
            tidy={leftTidy}
            auto={autoTidy}
            onAuto={setAutoTidy}
            lang={lang}
            strings={strings}
          />
          <SideFooter
            title={s.secondTitle}
            text={right}
            error={rightTidy.error ?? (sideError?.side === 'right' ? sideError.error : null)}
            tidy={rightTidy}
            auto={autoTidy}
            onAuto={setAutoTidy}
            /* One switch for both sides, so it is not shown twice. */
            showSwitch={!isEmpty}
            lang={lang}
            strings={strings}
            divided
          />
        </footer>
      </section>

      {(['left', 'right'] as const).map(
        (side) =>
          repeats[side] > 0 && (
            <p key={side} className="ud-legend">
              <Status tone="warn">
                {side === 'left' ? s.firstTitle : s.secondTitle}: {plural(lang, c.repeats, repeats[side])}
              </Status>
            </p>
          ),
      )}

      {/* Prose here is set in the body face, not the engraved legend one: the
          legend style is small caps for two-word labels, and a full sentence
          in it is a wall to read rather than a line. The legend row below
          keeps that style, because that is what it is for. */}
      {!bothPresent ? (
        <p className="max-w-prose text-sm leading-relaxed text-temper">
          <Rich text={s.idle} />
        </p>
      ) : result?.identical && !formattingOnly ? (
        <p className="max-w-prose text-sm leading-relaxed text-sound">{s.identicalBody}</p>
      ) : (
        <p className="ud-legend flex flex-wrap items-center gap-x-4 gap-y-1 text-faint">
          <Legend strings={s} />
          <span className="ml-auto hidden sm:inline">{s.keyboardHint}</span>
        </p>
      )}
    </div>
  );
}

function useMarkers(sideError: SideError, side: Side, text: string): Marker[] {
  return useMemo(() => {
    if (!sideError || sideError.side !== side || sideError.error.fault) return [];
    const { error } = sideError;
    const from = editorOffsets(text)(error.offset ?? positionToOffset(text, error.line, error.column));
    return [{ from: Math.max(0, from - 1), to: from + 1, message: error.message }];
  }, [sideError, side, text]);
}

/** One half of the frame's header: a title, and what you can do to that side. */
function SideHeader({
  title,
  text,
  onFile,
  onClear,
  strings,
  divided = false,
}: {
  title: string;
  text: string;
  onFile: (text: string) => void;
  onClear: () => void;
  strings: IslandStrings;
  divided?: boolean;
}) {
  const c = strings.common;
  return (
    <div
      className={`flex min-h-12 flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2 ${
        divided ? 'border-l border-scribe' : ''
      }`}
    >
      <h2 className="ud-legend text-chalk">{title}</h2>
      <div className="ml-auto flex flex-wrap items-center justify-end gap-1.5">
        <FileButton onText={onFile} label={c.load} title={c.loadTitle} />
        <Button
          icon="trash"
          variant="danger"
          onClick={onClear}
          disabled={!text}
          aria-label={c.clear}
          title={c.clear}
        />
      </div>
    </div>
  );
}

function SideFooter({
  title,
  text,
  error,
  tidy,
  auto,
  onAuto,
  showSwitch,
  lang,
  strings,
  divided = false,
}: {
  title: string;
  text: string;
  error: JsonError | null;
  tidy: Tidy;
  auto: boolean;
  onAuto: (auto: boolean) => void;
  showSwitch?: boolean;
  lang: string;
  strings: IslandStrings;
  divided?: boolean;
}) {
  const s = strings.diff;
  const c = strings.common;
  const { removed } = tidy;
  /* What a tidy took out, for as long as it can be put back. */
  const gone = removed
    ? [
        removed.comments ? plural(lang, c.commentsRemoved, removed.comments) : '',
        removed.trailingCommas ? plural(lang, c.trailingCommasRemoved, removed.trailingCommas) : '',
        removed.nulls ? plural(lang, c.nullsRemoved, removed.nulls) : '',
      ].filter(Boolean)
    : [];
  return (
    <div
      className={`flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1 px-3 py-1.5 ${
        divided ? 'border-l border-scribe' : ''
      }`}
    >
      <span>{formatBytes(new Blob([text]).size)}</span>
      {error && (
        <span className="min-w-0 wrap-anywhere">
          <Status tone="error">{errorText(c, error)}</Status>
        </span>
      )}
      {gone.length > 0 && <span className="min-w-0 wrap-anywhere text-warn">{gone.join(' · ')}</span>}
      <TidyControl
        tidy={tidy}
        auto={auto}
        onAuto={onAuto}
        showSwitch={showSwitch}
        name={title}
        titles={{ tidy: s.tidySideTitle, auto: s.autoTidyTitle }}
        strings={strings}
      />
    </div>
  );
}

const KIND_TEXT: Record<ChangeKind, string> = {
  added: 'text-sound',
  removed: 'text-fault',
  changed: 'text-warn',
  moved: 'text-cherry',
};

const KIND_MARK: Record<ChangeKind, string> = {
  added: '+',
  removed: '−',
  changed: '→',
  moved: '⇅',
};

/**
 * A structural count. Not a button: these come from the parsed data, and the
 * navigation beside them walks the text — sending one to the other would be
 * quietly wrong on any document where the two disagree.
 */
function Tally({
  kind,
  count,
  strings,
}: {
  kind: ChangeKind;
  count: number;
  strings: IslandStrings['diff'];
}) {
  if (count === 0) return null;
  return (
    <span
      title={fill(strings.tallyTitle, { kind: strings.kinds[kind] })}
      className={`ud-legend inline-flex items-center gap-1 px-1 py-1 ${KIND_TEXT[kind]}`}
    >
      <span aria-hidden="true" className="ud-force text-sm leading-none">
        {KIND_MARK[kind]}
      </span>
      <span className="ud-force tabular-nums">{count}</span>
      <span className="sr-only">{strings.kinds[kind]}</span>
    </span>
  );
}

function Legend({ strings }: { strings: IslandStrings['diff'] }) {
  return (
    <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="inline-flex items-center gap-1.5">
        <span className="size-2.5 bg-fault/35 ring-1 ring-fault/60" />
        {strings.onlyFirst}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="size-2.5 bg-sound/35 ring-1 ring-sound/60" />
        {strings.onlySecond}
      </span>
    </span>
  );
}
