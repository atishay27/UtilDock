import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactCodeMirrorRef } from '@uiw/react-codemirror';

import { Icon } from '../Icon';
import { Share } from '../Share';
import { TidyControl } from '../Tidy';
import { JsonEditor, type Marker } from '../JsonEditor';
import { Button, FileButton, Panel, Status } from '../ui';
import { useCopy, useDebounced, useFileDrop, usePersistentState } from '../../lib/hooks';
import { useJsonWorker } from '../../lib/useJsonWorker';
import { useTidy } from '../../lib/useTidy';
import { ARRAY, BOOLEAN, isContainer, NUMBER, STRING, type JsonDocument } from '../../lib/json/document';
import { editorOffsets, formatBytes, positionToOffset, type JsonError, type Extras, type JsonStats } from '../../lib/json/types';
import { errorText, looseNotice } from '../../lib/json/notice';
import {
  allContainers,
  containersToDepth,
  describeRow,
  pathOf,
  search,
  visibleRows,
  type Row,
} from '../../lib/json/tree';
import { SAMPLE_DOCUMENT } from '../../lib/json/samples';
import { fill, plural } from '../../lib/i18n/format';
import type { IslandStrings } from '../../lib/i18n/ui/en';

const ROW_HEIGHT = 24;
const OVERSCAN = 12;

/** `lang` is the BCP 47 tag; `plural()` needs it for the count phrases. */
export default function JsonViewer({ lang, strings }: { lang: string; strings: IslandStrings }) {
  const s = strings.viewer;
  const c = strings.common;
  const [input, setInput, ready] = usePersistentState('utildock:json-viewer:input', '');
  const [query, setQuery] = useState('');
  const [autoTidy, setAutoTidy] = usePersistentState('utildock:json-viewer:autotidy', true);
  /** The numbers of the open containers in `doc`. 0 is the root. */
  const [expanded, setExpanded] = useState<Set<number>>(() => new Set([0]));
  const [doc, setDoc] = useState<JsonDocument | null>(null);
  const [error, setError] = useState<JsonError | null>(null);
  const [stats, setStats] = useState<JsonStats | null>(null);

  const [extras, setExtras] = useState<Extras | null>(null);
  const [repeats, setRepeats] = useState(0);

  const run = useJsonWorker();
  const editor = useRef<ReactCodeMirrorRef>(null);
  const tidy = useTidy({
    text: input,
    setText: setInput,
    view: () => editor.current?.view,
    run,
    lane: 'input',
    auto: autoTidy,
    options: { indent: '2' },
  });
  const debouncedInput = useDebounced(input, 180);
  const debouncedQuery = useDebounced(query, 160);

  useEffect(() => {
    if (!debouncedInput.trim()) {
      setDoc(null);
      setError(null);
      setStats(null);
      setExtras(null);
      setRepeats(0);
      return;
    }
    void run({ op: 'parse', text: debouncedInput }).then((response) => {
      if (response.ok) {
        const parsed = { ...response.doc, text: debouncedInput };
        setDoc(parsed);
        setStats(response.stats);
        setExtras(response.extras);
        setRepeats(response.repeats);
        setError(null);
        // Open the first two levels so the shape is visible immediately.
        setExpanded(containersToDepth(parsed, 2));
      } else {
        setDoc(null);
        setStats(null);
        setExtras(null);
        setRepeats(0);
        setError(response.error);
      }
    });
  }, [debouncedInput, run]);

  const found = useMemo(() => (doc ? search(doc, debouncedQuery) : null), [doc, debouncedQuery]);

  // While searching, force what holds a match open and hide everything else.
  const isOpen = useCallback(
    (node: number) => expanded.has(node) || Boolean(found?.isAncestor(node)),
    [expanded, found],
  );
  const rows = useMemo(
    () => (doc ? visibleRows(doc, isOpen, found?.isVisible) : []),
    [doc, isOpen, found],
  );

  const toggle = useCallback((node: number) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(node)) next.delete(node);
      else next.add(node);
      return next;
    });
  }, []);

  const markers: Marker[] = useMemo(() => {
    if (!error || error.fault) return [];
    const from = editorOffsets(input)(error.offset ?? positionToOffset(input, error.line, error.column));
    return [{ from: Math.max(0, from - 1), to: from + 1, message: error.message }];
  }, [error, input]);

  const { isOver, dropHandlers } = useFileDrop(tidy.load);
  const isEmpty = !input.trim();
  const notice = looseNotice(lang, c, extras);
  const problem = tidy.error ?? error;

  return (
    <div className="grid gap-4 lg:h-[calc(100vh-19rem)] lg:min-h-[460px] lg:grid-cols-2 lg:grid-rows-[auto_minmax(0,1fr)_auto]">
      <Panel
        title={s.sourceTitle}
        aligned
        highlighted={isOver}
        dropHandlers={dropHandlers}
        dropLabel={c.dropHere}
        strikeKey={tidy.landed}
        className="min-h-[320px]"
        actions={
          <>
            <Share current={{ a: input }} onLoad={(d) => tidy.replace(d.a)} ready={ready} strings={strings} />
            <FileButton onText={tidy.load} label={c.load} title={c.loadTitle} />
            <Button icon="sparkle" onClick={() => tidy.change(SAMPLE_DOCUMENT)} title={c.sampleTitle}>
              {c.sample}
            </Button>
            <Button
              icon="trash"
              variant="danger"
              onClick={() => tidy.replace('')}
              disabled={isEmpty}
              aria-label={c.clear}
              title={c.clear}
            />
          </>
        }
        footer={
          <>
            <span>{formatBytes(new Blob([input]).size)}</span>
            {problem ? (
              <Status tone="error">{errorText(c, problem)}</Status>
            ) : isEmpty ? (
              <Status tone="idle">{s.idle}</Status>
            ) : (
              <Status tone={notice ? 'warn' : 'ok'}>{notice ?? c.validJson}</Status>
            )}
            {repeats > 0 && !problem && !isEmpty && (
              <Status tone="warn">{plural(lang, c.repeats, repeats)}</Status>
            )}
            <TidyControl tidy={tidy} auto={autoTidy} onAuto={setAutoTidy} strings={strings} />
          </>
        }
      >
        <JsonEditor
          label={s.sourceLabel}
          value={input}
          onChange={tidy.change}
          onWholePaste={tidy.pasted}
          editorRef={editor}
          markers={markers}
          placeholder={s.placeholder}
        />
      </Panel>

      <Panel
        title={s.treeTitle}
        aligned
        className="min-h-[320px]"
        actions={
          <>
            <div className="relative">
              <Icon
                name="search"
                size={14}
                className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-faint"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={s.filter}
                aria-label={s.filterAria}
                disabled={!doc}
                /* w-44 cut the placeholder off mid-word at every width. */
                className="w-52 border border-scribe bg-anvil-lit py-1.5 pr-2 pl-8 text-[13px] text-chalk transition-colors placeholder:text-faint hover:border-scribe-strong focus:w-64"
              />
            </div>
            <Button
              onClick={() => doc && setExpanded(allContainers(doc))}
              disabled={!doc}
              title={s.expandAllTitle}
            >
              {s.expandAll}
            </Button>
            <Button
              onClick={() => setExpanded(new Set([0]))}
              disabled={!doc}
              title={s.collapseTitle}
            >
              {s.collapse}
            </Button>
          </>
        }
        footer={
          <>
            {stats ? (
              <>
                <span>
                  {fill(c.stats, {
                    objects: stats.objects,
                    arrays: stats.arrays,
                    keys: stats.keys,
                    depth: stats.depth,
                  })}
                </span>
                {debouncedQuery.trim() && (
                  <span className="text-cherry">
                    {plural(lang, s.matching, found?.count ?? 0)}
                  </span>
                )}
                <span className="ml-auto text-faint">
                  {fill(s.rowsShown, { count: rows.length })}
                </span>
              </>
            ) : (
              <span className="text-faint">{s.nothingYet}</span>
            )}
          </>
        }
      >
        {!doc ? (
          <div className="grid h-full place-items-center p-6 text-center">
            <p className="max-w-xs text-sm leading-relaxed text-temper">
              {/* Named panels rather than sides: below lg the two stack, and
                  "on the left" then points at nothing. */}
              {error ? s.emptyError : s.emptyValid}
            </p>
          </div>
        ) : (
          <TreeRows
            doc={doc}
            rows={rows}
            isOpen={isOpen}
            isMatch={found?.isMatch}
            onToggle={toggle}
            strings={s}
            common={c}
          />
        )}
      </Panel>
    </div>
  );
}

interface TreeRowsProps {
  doc: JsonDocument;
  rows: number[];
  isOpen: (node: number) => boolean;
  isMatch?: (node: number) => boolean;
  onToggle: (node: number) => void;
  strings: IslandStrings['viewer'];
  common: IslandStrings['common'];
}

/**
 * Windowed row list. Every row is exactly ROW_HEIGHT tall, so the visible slice
 * is pure arithmetic — no measurement, no per-row observers.
 */
function TreeRows({ doc, rows, isOpen, isMatch, onToggle, strings, common }: TreeRowsProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [height, setHeight] = useState(600);

  useEffect(() => {
    const element = scroller.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setHeight(entry!.contentRect.height));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const start = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
  const end = Math.min(rows.length, Math.ceil((scrollTop + height) / ROW_HEIGHT) + OVERSCAN);
  const slice = rows.slice(start, end);

  if (rows.length === 0) {
    return (
      <div className="grid h-full place-items-center p-6 text-center">
        <p className="text-sm text-temper">{strings.noFilterMatch}</p>
      </div>
    );
  }

  return (
    <div
      ref={scroller}
      onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
      className="h-full overflow-auto font-mono text-[13px]"
      role="tree"
      aria-label={strings.treeAria}
    >
      <div style={{ height: rows.length * ROW_HEIGHT, position: 'relative' }}>
        <div style={{ transform: `translateY(${start * ROW_HEIGHT}px)` }}>
          {slice.map((node) => (
            <TreeRow
              key={node}
              doc={doc}
              row={describeRow(doc, node, isOpen(node))}
              isMatch={isMatch?.(node) ?? false}
              onToggle={onToggle}
              strings={strings}
              common={common}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function TreeRow({
  doc,
  row,
  isMatch,
  onToggle,
  strings,
  common,
}: {
  doc: JsonDocument;
  row: Row;
  isMatch: boolean;
  onToggle: (node: number) => void;
  strings: IslandStrings['viewer'];
  common: IslandStrings['common'];
}) {
  const { copy, copied } = useCopy(1200);
  const path = pathOf(doc, row.id);

  return (
    <div
      className={`group flex items-center pr-3 whitespace-nowrap hover:bg-anvil-lit ${
        isMatch ? 'bg-cherry/10' : ''
      }`}
      style={{ height: ROW_HEIGHT, paddingLeft: 8 + row.depth * 14 }}
      role="treeitem"
      aria-expanded={row.expandable ? row.expanded : undefined}
    >
      {row.expandable ? (
        <button
          type="button"
          onClick={() => onToggle(row.id)}
          className="mr-1 grid size-4 shrink-0 place-items-center text-faint hover:text-chalk"
          aria-label={row.expanded ? strings.collapse : strings.expand}
        >
          <Icon name={row.expanded ? 'chevron-down' : 'chevron-right'} size={12} />
        </button>
      ) : (
        <span className="mr-1 size-4 shrink-0" />
      )}

      {row.key !== null && (
        <>
          <span className={row.keyIsIndex ? 'text-faint' : 'text-key'}>
            {row.keyIsIndex ? row.key : `"${row.key}"`}
          </span>
          <span className="mr-1 text-temper">:</span>
        </>
      )}

      {isContainer(doc, row.id) ? <Container row={row} /> : <Value row={row} />}

      <button
        type="button"
        onClick={() => void copy(path)}
        title={fill(common.copyPathTitle, { path })}
        className="ml-2 hidden shrink-0 items-center gap-1 px-1.5 py-0.5 text-[11px] text-faint group-hover:inline-flex hover:bg-bench hover:text-chalk"
      >
        <Icon name={copied ? 'check' : 'copy'} size={11} />
        {copied ? common.pathCopied : common.path}
      </button>
    </div>
  );
}

/** `{` when open; `{ … 5 }` when collapsed, so the size stays visible. */
function Container({ row }: { row: Row }) {
  const [open, close] = row.kind === ARRAY ? ['[', ']'] : ['{', '}'];
  if (row.expanded) return <span className="text-temper">{open}</span>;
  return (
    <span className="text-temper">
      {open}
      {row.childCount === 0 ? '' : <span className="text-faint"> … {row.childCount} </span>}
      {close}
    </span>
  );
}

function Value({ row }: { row: Row }) {
  switch (row.kind) {
    case STRING:
      return <span className="text-string">"{row.value}"</span>;
    case NUMBER:
      return <span className="text-number">{row.value}</span>;
    case BOOLEAN:
      return <span className="text-boolean">{row.value}</span>;
    default:
      return <span className="text-nullish italic">null</span>;
  }
}
