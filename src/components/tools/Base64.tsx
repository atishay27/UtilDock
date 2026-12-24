import { useEffect, useMemo, useState } from 'react';

import { Card, ConvertPanels, MAX_EDITOR, useSource } from '../ConvertPanels';
import { Button, Segmented, Toggle } from '../ui';
import { downloadBlob, downloadText, useDebounced, usePersistentState } from '../../lib/hooks';
import { useEncodeWorker } from '../../lib/useEncodeWorker';
import type { Base64Options } from '../../lib/encode/base64';
import type { Base64Result } from '../../lib/encode/ops';
import { MAX_BYTES } from '../../lib/encode/types';
import { SAMPLE_BASE64, SAMPLE_TEXT } from '../../lib/encode/samples';
import { formatBytes } from '../../lib/json/types';
import { fill, plural } from '../../lib/i18n/format';
import type { IslandStrings } from '../../lib/i18n/ui/en';

const DEFAULTS: Base64Options = {
  direction: 'encode',
  urlSafe: false,
  padding: true,
  wrap: false,
  dataUri: false,
};

/** Options from storage: keep only what is valid. */
function readOptions(raw: unknown): Base64Options {
  const given = (raw && typeof raw === 'object' ? raw : {}) as Partial<Base64Options>;
  const flag = (key: 'urlSafe' | 'padding' | 'wrap' | 'dataUri') =>
    typeof given[key] === 'boolean' ? given[key] : DEFAULTS[key];
  return {
    direction: given.direction === 'decode' ? 'decode' : 'encode',
    urlSafe: flag('urlSafe'),
    padding: flag('padding'),
    wrap: flag('wrap'),
    dataUri: flag('dataUri'),
  };
}

/** `strings` is a prop, never an import: see JsonFormatter. */
export default function Base64({ lang, strings }: { lang: string; strings: IslandStrings }) {
  const s = strings.base64;
  const e = strings.encode;

  /* The switches are saved. The input is not, and must not be: see ConvertPanels. */
  const [stored, setStored] = usePersistentState<Base64Options>(
    'utildock:base64:options',
    DEFAULTS,
  );
  const options = useMemo(() => readOptions(stored), [stored]);
  const set = (change: Partial<Base64Options>) => setStored({ ...options, ...change });
  const encoding = options.direction === 'encode';

  const input = useSource();
  const { source, isEmpty } = input;

  /* Debounced as one: see JsonCsv. */
  const job = useMemo(() => ({ source, options }), [source, options]);
  const debounced = useDebounced(job, 180);
  const [latest, setLatest] = useState<{ job: typeof job; result: Base64Result } | null>(null);
  const run = useEncodeWorker();

  useEffect(() => {
    const { source: from, options: how } = debounced;
    if (from.kind === 'text' && !from.text.trim() && (!from.text || how.direction === 'decode')) {
      setLatest(null);
      return;
    }
    void run({
      op: 'base64',
      source: from.kind === 'text' ? from.text : from.blob,
      options: how,
    }).then(({ result }) => setLatest({ job: debounced, result }));
  }, [debounced, run]);

  const nothing = isEmpty || (!encoding && source.kind === 'text' && !source.text.trim());
  const outcome =
    !nothing && latest?.job.options.direction === options.direction ? latest : null;
  const settled = outcome?.job === job;
  const done = outcome?.result.ok ? outcome.result : null;
  const failure = outcome && !outcome.result.ok ? outcome.result : null;

  const output = done?.text ?? '';
  const isFile = source.kind === 'file';
  const asUri = encoding && isFile && options.dataUri;

  const fault = (() => {
    if (!failure || !settled) return null;
    switch (failure.fault) {
      case 'too-large':
        return { text: fill(e.tooLarge, { size: formatBytes(MAX_BYTES) }) };
      case 'failed':
        return { text: e.failed };
      case 'not-base64-uri':
        return { text: s.notBase64Uri };
      default: {
        const { line, column } = failure;
        const template =
          failure.fault === 'character'
            ? s.badCharacter
            : failure.fault === 'length'
              ? s.badLength
              : s.afterPadding;
        const character = failure.fault === 'character' ? failure.character : '';
        return { text: fill(template, { line, column, character }), at: { line, column } };
      }
    }
  })();

  const status = (() => {
    if (nothing) return { tone: 'idle' as const, text: encoding ? s.idleEncode : s.idleDecode };
    if (!settled) return { tone: 'idle' as const, text: e.working };
    if (fault) return { tone: 'error' as const, text: fault.text };
    if (done && done.text === null) return { tone: 'warn' as const, text: s.binaryStatus };
    return { tone: 'ok' as const, text: encoding ? e.encoded : e.decoded };
  })();

  const notes = done ? describe(done, lang, s) : [];
  const extension = done?.extension;
  const decodedName = `${e.decodedFile}.${extension ?? (done?.text === null ? 'bin' : 'txt')}`;

  const swap = () => {
    if (!done) return;
    if (encoding) {
      if (output.length <= MAX_EDITOR) input.setText(output);
      else input.hold(new Blob([output], { type: 'text/plain' }), `${e.encodedFile}.txt`);
    } else if (done.text !== null && output.length <= MAX_EDITOR && !output.includes('\r')) {
      input.setText(output);
    } else {
      // Bytes, or line endings that an editor would change.
      input.hold(new Blob([done.bytes]), decodedName);
    }
    set({ direction: encoding ? 'decode' : 'encode' });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border border-scribe-strong bg-bench px-3 py-2">
        <Segmented
          label={strings.csv.direction}
          value={options.direction}
          onChange={(direction) => set({ direction })}
          options={[
            { value: 'encode', text: e.encode },
            { value: 'decode', text: e.decode },
          ]}
        />
        {encoding && (
          <>
            <Toggle
              checked={options.urlSafe && !asUri}
              onChange={(urlSafe) => set({ urlSafe })}
              title={s.urlSafeTitle}
              disabled={asUri}
            >
              {s.urlSafe}
            </Toggle>
            <Toggle
              checked={options.padding || asUri}
              onChange={(padding) => set({ padding })}
              title={s.paddingTitle}
              disabled={asUri}
            >
              {s.padding}
            </Toggle>
            <Toggle
              checked={options.wrap && !asUri}
              onChange={(wrap) => set({ wrap })}
              title={s.wrapTitle}
              disabled={asUri}
            >
              {s.wrap}
            </Toggle>
            <Toggle
              checked={asUri}
              onChange={(dataUri) => set({ dataUri })}
              title={s.dataUriTitle}
              disabled={!isFile}
            >
              {s.dataUri}
            </Toggle>
          </>
        )}
        <span className="ml-auto">
          <Button
            icon="convert"
            onClick={swap}
            disabled={!done || !settled || done.size === 0}
            title={strings.csv.swapTitle}
          >
            {strings.csv.swap}
          </Button>
        </span>
      </div>

      <ConvertPanels
        lang={lang}
        strings={strings}
        input={input}
        editorKey={options.direction}
        inputTitle={encoding ? s.plainTitle : 'Base64'}
        outputTitle={encoding ? 'Base64' : e.decoded}
        placeholder={encoding ? s.placeholderEncode : s.placeholderDecode}
        sample={encoding ? SAMPLE_TEXT : SAMPLE_BASE64}
        onFile={(file) => (encoding ? input.hold(file, file.name) : void input.open(file, file.name))}
        status={status}
        fault={fault}
        inputSize={isFile ? source.blob.size : new Blob([source.text]).size}
        output={output}
        outputSize={done?.size ?? 0}
        settled={settled}
        notes={notes}
        binary={
          done?.text === null ? (
            <Card>
              <p className="text-sm leading-relaxed text-chalk">
                {fill(s.binary, { size: formatBytes(done.size) })}
              </p>
              {extension && (
                <p className="mt-2 text-sm leading-relaxed text-temper">
                  {fill(s.looksLike, { type: extension.toUpperCase() })}
                </p>
              )}
              <div className="mt-4">
                <Button
                  icon="download"
                  variant="primary"
                  disabled={!settled}
                  onClick={() => downloadBlob(new Blob([done.bytes]), decodedName)}
                >
                  {s.downloadBytes}
                </Button>
              </div>
            </Card>
          ) : undefined
        }
        onDownload={
          !done || done.size === 0
            ? null
            : encoding
              ? () => downloadText(output, `${e.encodedFile}.txt`)
              : () => downloadBlob(new Blob([done.bytes]), decodedName)
        }
      />
    </div>
  );
}

/** One sentence for each thing the result does not show by itself. */
function describe(
  { notes }: Extract<Base64Result, { ok: true }>,
  lang: string,
  s: IslandStrings['base64'],
): string[] {
  return [
    notes.replaced ? plural(lang, s.replaced, notes.replaced) : '',
    notes.dataUri ? fill(s.fromDataUri, { type: notes.dataUri }) : '',
    notes.pem ? fill(s.fromPem, { label: notes.pem }) : '',
    notes.basic ? s.fromBasic : '',
    notes.mixed ? s.mixed : '',
    notes.strayBits ? s.strayBits : '',
    notes.nulls ? plural(lang, s.nulls, notes.nulls) : '',
  ].filter(Boolean);
}
