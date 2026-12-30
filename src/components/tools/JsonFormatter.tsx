import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactCodeMirrorRef } from '@uiw/react-codemirror';

import { JsonEditor, type Marker } from '../JsonEditor';
import { Share } from '../Share';
import { TidyControl } from '../Tidy';
import { Button, CopyButton, FileButton, Panel, Select, Status, Toggle } from '../ui';
import { useDebounced, useFileDrop, usePersistentState, downloadText } from '../../lib/hooks';
import { useJsonWorker } from '../../lib/useJsonWorker';
import { useTidy } from '../../lib/useTidy';
import { editorOffsets, formatBytes, positionToOffset, type JsonError, type Extras, type JsonStats } from '../../lib/json/types';
import { errorText, looseNotice } from '../../lib/json/notice';
import type { IndentStyle } from '../../lib/json/format';
import { SAMPLE_DOCUMENT } from '../../lib/json/samples';
import { fill, plural } from '../../lib/i18n/format';
import type { IslandStrings } from '../../lib/i18n/ui/en';

type Mode = 'pretty' | 'minified';

/**
 * `strings` arrives as a prop rather than being imported.
 *
 * An import here would pull a dictionary — and through it, every locale's
 * dictionary — into this island's chunk, which is the one cost this whole
 * approach exists to avoid. As a prop, the JavaScript is byte-identical in
 * every language and only the handful of strings this tool uses are serialised
 * into the page.
 */
export default function JsonFormatter({
  lang,
  strings,
}: {
  lang: string;
  strings: IslandStrings;
}) {
  const s = strings.formatter;
  const c = strings.common;
  const [input, setInput, ready] = usePersistentState('utildock:json-formatter:input', '');
  const [indent, setIndent] = usePersistentState<IndentStyle>('utildock:json-formatter:indent', '2');
  const [sortKeys, setSortKeys] = usePersistentState('utildock:json-formatter:sort', false);
  const [removeNulls, setRemoveNulls] = usePersistentState(
    'utildock:json-formatter:nulls',
    false,
  );
  const [autoTidy, setAutoTidy] = usePersistentState('utildock:json-formatter:autotidy', true);
  const [mode, setMode] = useState<Mode>('pretty');

  const [output, setOutput] = useState('');
  const [error, setError] = useState<JsonError | null>(null);
  const [stats, setStats] = useState<JsonStats | null>(null);
  const [nullsRemoved, setNullsRemoved] = useState(0);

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
    options: { indent },
  });
  const debouncedInput = useDebounced(input, 180);

  useEffect(() => {
    if (!debouncedInput.trim()) {
      setOutput('');
      setError(null);
      setStats(null);
      setNullsRemoved(0);
      setExtras(null);
      setRepeats(0);
      return;
    }

    const request =
      mode === 'pretty'
        ? ({ op: 'format', text: debouncedInput, indent, sortKeys, removeNulls } as const)
        : ({ op: 'minify', text: debouncedInput, sortKeys, removeNulls } as const);

    void run(request).then((response) => {
      if (response.ok) {
        setOutput(response.output);
        setStats(response.stats);
        setNullsRemoved(response.nullsRemoved);
        setExtras(response.extras);
        setRepeats(response.repeats);
        setError(null);
      } else {
        setOutput('');
        setStats(null);
        setNullsRemoved(0);
        setExtras(null);
        setRepeats(0);
        setError(response.error);
      }
    });
  }, [debouncedInput, indent, sortKeys, removeNulls, mode, run]);

  const markers: Marker[] = useMemo(() => {
    if (!error || error.fault) return [];
    const from = editorOffsets(input)(error.offset ?? positionToOffset(input, error.line, error.column));
    return [{ from: Math.max(0, from - 1), to: from + 1, message: error.message }];
  }, [error, input]);

  const { isOver, dropHandlers } = useFileDrop(tidy.load);

  const isEmpty = !input.trim();
  const notice = looseNotice(lang, c, extras);
  const problem = tidy.error ?? error;

  /* Against what was pasted. Tidy is this page's doing, and would otherwise
     count as a saving. */
  const change = useMemo(() => {
    if (!output || !input) return null;
    const before = new Blob([tidy.original ?? input]).size;
    return Math.round(((new Blob([output]).size - before) / before) * 100);
  }, [output, input, tidy.original]);

  return (
    <div className="grid gap-4 lg:h-[calc(100vh-19rem)] lg:min-h-[440px] lg:grid-cols-2 lg:grid-rows-[auto_minmax(0,1fr)_auto]">
      <Panel
        title={s.inputTitle}
        aligned
        highlighted={isOver}
        dropHandlers={dropHandlers}
        dropLabel={c.dropHere}
        strikeKey={tidy.landed}
        className="min-h-[300px]"
        actions={
          <>
            <Share current={{ a: input }} onLoad={(d) => tidy.replace(d.a)} ready={ready} strings={strings} />
            <FileButton onText={tidy.load} label={c.load} title={c.loadTitle} />
            <Button icon="sparkle" onClick={() => tidy.change(SAMPLE_DOCUMENT)} title={c.sampleTitle}>
              {c.sample}
            </Button>
            <Button icon="trash" variant="danger" onClick={() => tidy.replace('')} disabled={isEmpty}>
              {c.clear}
            </Button>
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
          label={s.inputLabel}
          value={input}
          onChange={tidy.change}
          onWholePaste={tidy.pasted}
          editorRef={editor}
          markers={markers}
          placeholder={s.placeholder}
        />
      </Panel>

      <Panel
        title={mode === 'pretty' ? s.formattedTitle : s.minifiedTitle}
        aligned
        strikeKey={output}
        className="min-h-[300px]"
        actions={
          <>
            <Select
              label={s.indent}
              value={indent}
              disabled={mode === 'minified'}
              onChange={(event) => setIndent(event.target.value as IndentStyle)}
            >
              <option value="2">{fill(s.spaces, { count: 2 })}</option>
              <option value="3">{fill(s.spaces, { count: 3 })}</option>
              <option value="4">{fill(s.spaces, { count: 4 })}</option>
              <option value="tab">{s.tab}</option>
            </Select>
            <Toggle checked={sortKeys} onChange={setSortKeys} title={s.sortKeysTitle}>
              {s.sortKeys}
            </Toggle>
            <Toggle checked={removeNulls} onChange={setRemoveNulls} title={c.removeNullsTitle}>
              {c.removeNulls}
            </Toggle>
            <div className="flex border border-scribe-strong">
              {(['pretty', 'minified'] as const).map((option, index) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setMode(option)}
                  aria-pressed={mode === option}
                  className={`ud-legend px-3 py-1.5 transition-colors ${index > 0 ? 'border-l border-scribe-strong' : ''} ${
                    mode === option
                      ? 'bg-cherry text-on-cherry'
                      : 'bg-anvil text-temper hover:text-chalk'
                  }`}
                >
                  {option === 'pretty' ? s.pretty : s.minify}
                </button>
              ))}
            </div>
          </>
        }
        /* Copy and Download live in the footer: keeping them out of the header
           stops it wrapping to two rows at intermediate widths, which used to
           push this editor's first line out of step with the input's. */
        footer={
          <>
            <span>{formatBytes(new Blob([output]).size)}</span>
            {stats && (
              <span className="text-faint">
                {fill(c.stats, {
                  objects: stats.objects,
                  arrays: stats.arrays,
                  keys: stats.keys,
                  depth: stats.depth,
                })}
              </span>
            )}
            {nullsRemoved > 0 && (
              <span className="text-sound">{plural(lang, c.nullsRemoved, nullsRemoved)}</span>
            )}
            {mode === 'minified' && !!extras?.comments && (
              <span className="text-warn">{plural(lang, c.commentsRemoved, extras.comments)}</span>
            )}
            {change !== null && (
              <span className="text-faint">
                {change === 0
                  ? s.sameSize
                  : fill(s.sizeDelta, { delta: `${change > 0 ? '+' : ''}${change}` })}
              </span>
            )}
            <span className="ml-auto flex items-center gap-1.5">
              <CopyButton
                text={output}
                label={c.copy}
                copiedLabel={c.copied}
                title={c.copyTitle}
              />
              <Button
                icon="download"
                onClick={() =>
                  downloadText(output, mode === 'pretty' ? s.prettyFile : s.minifiedFile)
                }
                aria-label={c.download}
                disabled={!output}
                title={c.download}
              />
            </span>
          </>
        }
      >
        <JsonEditor label={s.outputLabel} value={output} readOnly wrap={mode === 'minified'} />
      </Panel>
    </div>
  );
}
