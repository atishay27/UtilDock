import { useEffect, useMemo, useState } from 'react';

import { JsonEditor, type Marker } from '../JsonEditor';
import { Share } from '../Share';
import { Button, CopyButton, FileButton, Panel, Status, Toggle, Segmented } from '../ui';
import { downloadText, useDebounced, useFileDrop, usePersistentState } from '../../lib/hooks';
import { useJsonWorker } from '../../lib/useJsonWorker';
import { looseNotice } from '../../lib/json/notice';
import type { TypeScriptOptions, TypeScriptResult } from '../../lib/json/typescript';
import { SAMPLE_TYPES } from '../../lib/json/samples';
import { formatBytes, positionToOffset } from '../../lib/json/types';
import { fill, plural } from '../../lib/i18n/format';
import type { IslandStrings } from '../../lib/i18n/ui/en';

const DEFAULTS: TypeScriptOptions = { root: 'Root', style: 'interface', export: true };
const MAX_ROOT = 60;

/** Options from storage or from somebody else's link: keep only what is valid. */
function readOptions(raw: unknown): TypeScriptOptions {
  const given = (raw && typeof raw === 'object' ? raw : {}) as Partial<TypeScriptOptions>;
  return {
    root: typeof given.root === 'string' ? given.root.slice(0, MAX_ROOT) : DEFAULTS.root,
    style: given.style === 'type' ? 'type' : 'interface',
    export: typeof given.export === 'boolean' ? given.export : DEFAULTS.export,
  };
}

function parseOptions(text: string): TypeScriptOptions {
  try {
    return readOptions(JSON.parse(text));
  } catch {
    return DEFAULTS;
  }
}

/** `strings` is a prop, never an import: see JsonFormatter. */
export default function JsonTypeScript({ lang, strings }: { lang: string; strings: IslandStrings }) {
  const s = strings.typescript;
  const c = strings.common;
  const [input, setInput, inputReady] = usePersistentState('utildock:json-typescript:input', '');
  const [stored, setStored, optionsReady] = usePersistentState<TypeScriptOptions>(
    'utildock:json-typescript:options',
    DEFAULTS,
  );
  const options = useMemo(() => readOptions(stored), [stored]);
  const set = (change: Partial<TypeScriptOptions>) => setStored({ ...options, ...change });

  const job = useMemo(() => ({ input, options }), [input, options]);
  const debounced = useDebounced(job, 180);
  const [latest, setLatest] = useState<{ job: typeof job; result: TypeScriptResult } | null>(null);

  const run = useJsonWorker();

  useEffect(() => {
    if (!debounced.input.trim()) {
      setLatest(null);
      return;
    }
    void run({ op: 'typescript', text: debounced.input, options: debounced.options }).then(
      ({ result }) => setLatest({ job: debounced, result }),
    );
  }, [debounced, run]);

  const { isOver, dropHandlers } = useFileDrop(setInput);

  const isEmpty = !input.trim();
  /* The last result stays up while the next is worked out, but is never described
     as the answer to newer text. */
  const outcome = isEmpty ? null : latest;
  const settled = outcome?.job === job;

  const done = outcome?.result.ok ? outcome.result : null;
  const failure = outcome && !outcome.result.ok ? outcome.result : null;
  const output = done?.output ?? '';

  const failureText = !failure
    ? ''
    : failure.fault === 'syntax'
      ? fill(c.errorAt, {
          line: failure.error.line,
          column: failure.error.column,
          message: failure.error.message,
        })
      : s.tooLarge;

  const markers: Marker[] = useMemo(() => {
    if (!failure || !settled || failure.fault !== 'syntax') return [];
    // The editor holds every line end as one character.
    const text = input.replace(/\r\n?/g, '\n');
    const { line, column } = failure.error;
    const at = Math.max(0, Math.min(positionToOffset(text, line, column), text.length - 1));
    return [{ from: at, to: at + 1, message: failureText }];
  }, [failure, settled, input, failureText]);

  const notice = looseNotice(lang, c, done?.extras);
  const verdict = (() => {
    if (isEmpty) return { tone: 'idle' as const, text: strings.formatter.idle };
    if (!settled) return { tone: 'idle' as const, text: strings.validator.checking };
    if (failure) return { tone: 'error' as const, text: failureText };
    if (notice) return { tone: 'warn' as const, text: notice };
    return { tone: 'ok' as const, text: c.validJson };
  })();

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border border-scribe-strong bg-bench px-3 py-2">
        {/* Keywords, not words: the same in every language. */}
        <Segmented
          label={s.style}
          value={options.style}
          onChange={(style) => set({ style })}
          options={[
            { value: 'interface', text: 'interface', title: s.interfaceTitle },
            { value: 'type', text: 'type', title: s.typeTitle },
          ]}
        />

        <label className="ud-legend inline-flex items-center gap-2" title={s.rootTitle}>
          {s.root}
          <input
            type="text"
            value={options.root}
            onChange={(event) => set({ root: event.target.value })}
            placeholder={DEFAULTS.root}
            maxLength={MAX_ROOT}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            className="w-40 border border-scribe-strong bg-anvil px-2 py-1.5 font-mono text-[13px] tracking-normal text-chalk normal-case transition-colors placeholder:text-faint hover:border-cherry"
          />
        </label>

        <Toggle
          checked={options.export}
          onChange={(value) => set({ export: value })}
          title={s.exportTitle}
        >
          {s.export}
        </Toggle>
      </div>

      <div className="grid gap-4 lg:h-[calc(100vh-22rem)] lg:min-h-[500px] lg:grid-cols-2 lg:grid-rows-[auto_minmax(0,1fr)_auto]">
        {/* gap-y-0: see JsonCsv. */}
        <Panel
          title="JSON"
          aligned
          highlighted={isOver}
          dropHandlers={dropHandlers}
          dropLabel={c.dropHere}
          className="min-h-[300px] lg:gap-y-0"
          actions={
            <>
              <Share
                /* No settings with an empty document: they are not work to give back. */
                current={{ a: input, b: isEmpty ? undefined : JSON.stringify(options) }}
                onLoad={(d) => {
                  setInput(d.a);
                  if (d.b) setStored(parseOptions(d.b));
                }}
                ready={inputReady && optionsReady}
                strings={strings}
              />
              <FileButton onText={setInput} label={c.load} title={c.loadTitle} />
              <Button icon="sparkle" onClick={() => setInput(SAMPLE_TYPES)} title={c.sampleTitle}>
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

        <Panel
          title="TypeScript"
          aligned
          strikeKey={output}
          className="min-h-[300px] lg:gap-y-0"
          footer={
            <>
              <span>{formatBytes(new Blob([output]).size)}</span>
              {done && <span className="text-faint">{plural(lang, s.types, done.types)}</span>}
              <span className="ml-auto flex items-center gap-1.5">
                <CopyButton
                  text={output}
                  disabled={!settled}
                  label={c.copy}
                  copiedLabel={c.copied}
                  title={c.copyTitle}
                />
                <Button
                  icon="download"
                  onClick={() => done && downloadText(`${output}\n`, `${done.root}.ts`)}
                  aria-label={c.download}
                  disabled={!output || !settled}
                  title={c.download}
                />
              </span>
            </>
          }
        >
          <JsonEditor language="plain" label={s.outputLabel} value={output} readOnly />
        </Panel>
      </div>
    </div>
  );
}
