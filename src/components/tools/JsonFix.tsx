import { useEffect, useMemo, useRef, useState } from 'react';

import { FixList } from '../FixList';
import { JsonEditor, type Marker } from '../JsonEditor';
import { Share } from '../Share';
import { TidyButton } from '../Tidy';
import { Button, CopyButton, Empty, FileButton, Panel, Status, Toggle } from '../ui';
import { CONFIRM_TIME, downloadText, useDebounced, useFileDrop, usePersistentState } from '../../lib/hooks';
import { useJsonWorker } from '../../lib/useJsonWorker';
import { looseNotice } from '../../lib/json/notice';
import type { ResponseFor } from '../../lib/json/ops';
import { SAMPLE_REPAIR } from '../../lib/json/samples';
import { editorOffsets, formatBytes, positionToOffset } from '../../lib/json/types';
import { fill, plural } from '../../lib/i18n/format';
import type { IslandStrings } from '../../lib/i18n/ui/en';

interface Outcome extends Pick<ResponseFor<'repair'>, 'result' | 'extras' | 'tidied'> {
  source: string;
  strict: boolean;
}

/** `strings` is a prop, never an import: see JsonFormatter. */
export default function JsonFix({ lang, strings }: { lang: string; strings: IslandStrings }) {
  const s = strings.fix;
  const c = strings.common;
  const v = strings.validator;
  const [input, setInput, inputReady] = usePersistentState('utildock:json-fix:input', '');
  const [strict, setStrict, strictReady] = usePersistentState('utildock:json-fix:strict', true);
  const [tidy, setTidy] = usePersistentState('utildock:json-fix:tidy', true);
  const [latest, setLatest] = useState<Outcome | null>(null);

  const run = useJsonWorker();
  const debouncedInput = useDebounced(input, 180);

  useEffect(() => {
    if (!debouncedInput.trim()) {
      setLatest(null);
      return;
    }
    void run({ op: 'repair', text: debouncedInput, strict }).then(({ result, extras, tidied }) =>
      setLatest({ source: debouncedInput, strict, result, extras, tidied }),
    );
  }, [debouncedInput, strict, run]);

  const { isOver, dropHandlers } = useFileDrop((text) => setInput(text));

  const isEmpty = !input.trim();
  const outcome = isEmpty ? null : latest;
  /* The last result stays up while the next is worked out, so typing does not
     flicker, but it is not described as the answer to newer text. */
  const settled = outcome?.source === input && outcome.strict === strict;

  const failure = outcome && !outcome.result.ok ? outcome.result : null;
  const repaired = outcome?.result.ok ? outcome.result : null;
  /* Null when the repair left it tidy already, and then there is nothing to undo. */
  const tidied = repaired ? outcome!.tidied : null;
  const output = (tidy ? tidied : null) ?? repaired?.output ?? '';
  const fixes = repaired?.fixes ?? [];
  const guesses = useMemo(() => fixes.filter((fix) => fix.guess).length, [repaired]);

  /** What the button just did, for a screen reader, and for the check it shows. */
  const [announced, setAnnounced] = useState<'tidied' | 'restored' | 'already' | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => setAnnounced(null), [latest]);
  const layOut = (next: boolean) => {
    setTidy(next);
    setAnnounced(!next ? 'restored' : tidied === null ? 'already' : 'tidied');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAnnounced(null), CONFIRM_TIME);
  };

  const extras = repaired ? outcome!.extras : null;
  const notice = looseNotice(lang, c, extras);
  const removed =
    outcome?.strict && extras
      ? [
          extras.comments ? plural(lang, c.commentsRemoved, extras.comments) : '',
          extras.trailingCommas ? plural(lang, c.trailingCommasRemoved, extras.trailingCommas) : '',
        ]
          .filter(Boolean)
          .join(' · ')
      : '';
  const aside = outcome?.strict ? removed : notice;

  const failureText = !failure
    ? ''
    : failure.tooDeep
      ? c.tooDeep
      : fill(v.noFix, { line: failure.line, column: failure.column });
  const markers: Marker[] = useMemo(() => {
    if (!failure || failure.tooDeep || !settled) return [];
    const toEditor = editorOffsets(input);
    const at = toEditor(Math.min(positionToOffset(input, failure.line, failure.column), input.length - 1));
    return [{ from: at, to: at + 1, message: failureText }];
  }, [failure, settled, input, failureText]);

  const verdict = (() => {
    if (isEmpty) return { tone: 'idle' as const, text: strings.formatter.idle };
    if (!settled) return { tone: 'idle' as const, text: v.checking };
    if (failure) return { tone: 'error' as const, text: failureText };
    if (!fixes.length) {
      return notice
        ? { tone: 'warn' as const, text: notice }
        : { tone: 'ok' as const, text: c.validJson };
    }
    const changes = plural(lang, s.changes, fixes.length);
    return guesses
      ? { tone: 'warn' as const, text: `${changes} · ${plural(lang, s.guesses, guesses)}` }
      : { tone: 'ok' as const, text: changes };
  })();

  return (
    <div className="grid gap-4 lg:h-[calc(100vh-19rem)] lg:min-h-[560px] lg:grid-cols-2">
      <Panel
        title={strings.formatter.inputTitle}
        highlighted={isOver}
        dropHandlers={dropHandlers}
        dropLabel={c.dropHere}
        className="min-h-[300px]"
        actions={
          <>
            <Share
              current={{ a: input }}
              onLoad={(d) => setInput(d.a)}
              ready={inputReady && strictReady}
              strings={strings}
            />
            <FileButton onText={(text) => setInput(text)} label={c.load} title={c.loadTitle} />
            <Button icon="sparkle" onClick={() => setInput(SAMPLE_REPAIR)} title={v.brokenTitle}>
              {c.sample}
            </Button>
            <Button icon="trash" variant="danger" onClick={() => setInput('')} disabled={!input}>
              {c.clear}
            </Button>
          </>
        }
        footer={
          <>
            <span>{formatBytes(new Blob([input]).size)}</span>
            <Status tone={verdict.tone}>{verdict.text}</Status>
          </>
        }
      >
        <JsonEditor
          label={strings.formatter.inputLabel}
          value={input}
          onChange={setInput}
          markers={markers}
          placeholder={strings.formatter.placeholder}
        />
      </Panel>

      <div className="grid min-h-0 min-w-0 gap-4 lg:grid-rows-[minmax(0,3fr)_minmax(0,2fr)]">
        <Panel
          title={s.outputTitle}
          strikeKey={output}
          className="min-h-[260px]"
          actions={
            <Toggle checked={strict} onChange={setStrict} title={v.makeStrictTitle}>
              {v.makeStrict}
            </Toggle>
          }
          footer={
            <>
              <span>{formatBytes(new Blob([output]).size)}</span>
              <span className="ml-auto flex flex-wrap items-center justify-end gap-x-4 gap-y-1">
                {repaired && (
                  <TidyButton
                    tidied={tidy && tidied !== null}
                    already={announced === 'already'}
                    onTidy={() => layOut(true)}
                    onUndo={() => layOut(false)}
                    title={s.tidyTitle}
                    undoTitle={s.undoTidyTitle}
                    strings={strings}
                  />
                )}
                <span role="status" className="sr-only">
                  {announced === 'tidied' && c.tidied}
                  {announced === 'restored' && c.tidyRestored}
                  {announced === 'already' && c.alreadyTidy}
                </span>
                <span className="flex items-center gap-1.5">
                  <CopyButton
                    text={output}
                    disabled={!settled}
                    label={c.copy}
                    copiedLabel={c.copied}
                    title={c.copyTitle}
                  />
                  <Button
                    icon="download"
                    onClick={() => downloadText(output, s.file)}
                    aria-label={c.download}
                    disabled={!output || !settled}
                    title={c.download}
                  />
                </span>
              </span>
            </>
          }
        >
          <JsonEditor label={s.outputLabel} value={output} readOnly />
        </Panel>

        <Panel title={s.changesTitle} className="min-h-[200px]">
          {failure ? (
            <div className="h-full overflow-auto p-4">
              <p className="border border-fault/40 bg-fault/8 p-3 text-sm text-chalk">
                {failureText}
              </p>
              {!failure.tooDeep && (
                <p className="mt-4 text-xs leading-relaxed text-faint">{s.stuck}</p>
              )}
            </div>
          ) : fixes.length ? (
            <div className="h-full overflow-auto">
              {aside && (
                <p className="border-b border-scribe px-4 py-2 text-sm text-temper">{aside}</p>
              )}
              <FixList fixes={fixes} strings={strings} />
            </div>
          ) : repaired ? (
            <Empty icon="check">{aside ? `${s.nothingElse} ${aside}` : s.valid}</Empty>
          ) : (
            <Empty icon="check-shield">{s.emptyBody}</Empty>
          )}
        </Panel>
      </div>
    </div>
  );
}
