import { useEffect, useMemo, useState } from 'react';

import { ConvertPanels, MAX_EDITOR, useSource } from '../ConvertPanels';
import { Button, CopyButton, Panel, Segmented, Toggle } from '../ui';
import { downloadText, useDebounced, usePersistentState } from '../../lib/hooks';
import { useEncodeWorker } from '../../lib/useEncodeWorker';
import type { UrlConversion } from '../../lib/encode/ops';
import { MAX_BYTES } from '../../lib/encode/types';
import type { Part, UrlBreakdown, UrlOptions } from '../../lib/encode/url';
import { SAMPLE_ENCODED_URL, SAMPLE_URL, SAMPLE_VALUE } from '../../lib/encode/samples';
import { formatBytes } from '../../lib/json/types';
import { fill, plural } from '../../lib/i18n/format';
import type { IslandStrings } from '../../lib/i18n/ui/en';

const DEFAULTS: UrlOptions = { direction: 'encode', scope: 'component', plus: false };

/** Options from storage: keep only what is valid. */
function readOptions(raw: unknown): UrlOptions {
  const given = (raw && typeof raw === 'object' ? raw : {}) as Partial<UrlOptions>;
  return {
    direction: given.direction === 'decode' ? 'decode' : 'encode',
    scope: given.scope === 'full' ? 'full' : 'component',
    plus: given.plus === true,
  };
}

/** `strings` is a prop, never an import: see JsonFormatter. */
export default function UrlEncoder({ lang, strings }: { lang: string; strings: IslandStrings }) {
  const s = strings.url;
  const e = strings.encode;

  /* The switches are saved. The input is not, and must not be: see ConvertPanels. */
  const [stored, setStored] = usePersistentState<UrlOptions>('utildock:url:options', DEFAULTS);
  const options = useMemo(() => readOptions(stored), [stored]);
  const set = (change: Partial<UrlOptions>) => setStored({ ...options, ...change });
  const encoding = options.direction === 'encode';
  const full = options.scope === 'full';

  const input = useSource();
  const { source, isEmpty } = input;

  /* Debounced as one: see JsonCsv. */
  const job = useMemo(() => ({ source, options }), [source, options]);
  const debounced = useDebounced(job, 180);
  const [latest, setLatest] = useState<{
    job: typeof job;
    result: UrlConversion;
    breakdown: UrlBreakdown | null;
  } | null>(null);
  const run = useEncodeWorker();

  useEffect(() => {
    const { source: from, options: how } = debounced;
    if (from.kind === 'text' && !from.text) {
      setLatest(null);
      return;
    }
    void run({
      op: 'url',
      source: from.kind === 'text' ? from.text : from.blob,
      options: how,
    }).then(({ result, breakdown }) => setLatest({ job: debounced, result, breakdown }));
  }, [debounced, run]);

  const outcome =
    !isEmpty && latest?.job.options.direction === options.direction ? latest : null;
  const settled = outcome?.job === job;
  const done = outcome?.result.ok ? outcome.result : null;
  const failure = outcome && !outcome.result.ok ? outcome.result : null;
  const output = done?.text ?? '';

  const fault = (() => {
    if (!failure || !settled) return null;
    switch (failure.fault) {
      case 'too-large':
        return { text: fill(e.tooLarge, { size: formatBytes(MAX_BYTES) }) };
      case 'failed':
        return { text: e.failed };
      default: {
        const { line, column, found } = failure;
        const template = { percent: s.badPercent, utf8: s.badUtf8, surrogate: s.badSurrogate }[
          failure.fault
        ];
        return { text: fill(template, { line, column, found }), at: { line, column } };
      }
    }
  })();

  const status = (() => {
    if (isEmpty) return { tone: 'idle' as const, text: encoding ? s.idleEncode : s.idleDecode };
    if (!settled) return { tone: 'idle' as const, text: e.working };
    if (fault) return { tone: 'error' as const, text: fault.text };
    return { tone: 'ok' as const, text: encoding ? e.encoded : e.decoded };
  })();

  const fileName = `${encoding ? e.encodedFile : e.decodedFile}.txt`;

  const swap = () => {
    if (output.length <= MAX_EDITOR && !output.includes('\r')) input.setText(output);
    else input.hold(new Blob([output], { type: 'text/plain' }), fileName);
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
        <Segmented
          label={s.scope}
          value={options.scope}
          onChange={(scope) => set({ scope })}
          options={[
            {
              value: 'component',
              text: s.component,
              title: encoding ? s.componentEncodeTitle : s.componentDecodeTitle,
            },
            { value: 'full', text: s.full, title: encoding ? s.fullEncodeTitle : s.fullDecodeTitle },
          ]}
        />
        <Toggle
          checked={options.plus && !full}
          onChange={(plus) => set({ plus })}
          title={s.plusTitle}
          disabled={full}
        >
          {s.plus}
        </Toggle>
        <span className="ml-auto">
          <Button
            icon="convert"
            onClick={swap}
            disabled={!output || !settled}
            title={strings.csv.swapTitle}
          >
            {strings.csv.swap}
          </Button>
        </span>
      </div>

      {/* The difference is what people come here unsure about, so it is stated and
          not left to a tooltip that a touchscreen never shows. */}
      <p className="text-sm leading-relaxed text-temper">
        {full
          ? encoding
            ? s.fullEncodeTitle
            : s.fullDecodeTitle
          : encoding
            ? s.componentEncodeTitle
            : s.componentDecodeTitle}
      </p>

      <ConvertPanels
        lang={lang}
        strings={strings}
        input={input}
        editorKey={options.direction}
        inputTitle={encoding ? s.plainTitle : e.encoded}
        outputTitle={encoding ? e.encoded : e.decoded}
        placeholder={encoding ? s.placeholderEncode : s.placeholderDecode}
        sample={encoding ? (full ? SAMPLE_URL : SAMPLE_VALUE) : SAMPLE_ENCODED_URL}
        onFile={(file) => void input.open(file, file.name)}
        status={status}
        fault={fault}
        inputSize={source.kind === 'file' ? source.blob.size : new Blob([source.text]).size}
        output={output}
        outputSize={done?.size ?? 0}
        settled={settled}
        notes={done?.escaped ? [plural(lang, s.alreadyEncoded, done.escaped)] : []}
        onDownload={output ? () => downloadText(output, fileName) : null}
      />

      {outcome?.breakdown && (
        <Breakdown url={outcome.breakdown} lang={lang} strings={strings} />
      )}
    </div>
  );
}

/** Longest value drawn in full. The copy button gives all of a longer one. */
const MAX_VALUE = 2000;

function Breakdown({
  url,
  lang,
  strings,
}: {
  url: UrlBreakdown;
  lang: string;
  strings: IslandStrings;
}) {
  const s = strings.url;
  const hidden = url.total - url.parameters.length;
  return (
    <Panel title={s.breakdownTitle}>
      <dl>
        <Row name={s.address} part={{ text: url.address, decoded: true }} strings={strings} />
        {url.path.text && <Row name={s.path} part={url.path} strings={strings} />}
        {url.fragment && <Row name={s.fragment} part={url.fragment} strings={strings} />}
      </dl>
      <h3 className="ud-legend flex flex-wrap gap-x-3 gap-y-1 border-b border-scribe bg-bench px-4 py-2 text-faint">
        <span className="text-chalk">{plural(lang, s.parameters, url.total)}</span>
        {url.total > 0 && <span>{s.formNote}</span>}
      </h3>
      <dl>
        {url.parameters.map(({ name, value }, index) => (
          <Row key={index} name={name} part={value} strings={strings} />
        ))}
      </dl>
      {hidden > 0 && (
        <p className="px-4 py-3 text-sm text-temper">{plural(lang, s.notListed, hidden)}</p>
      )}
    </Panel>
  );
}

function Row({
  name,
  part,
  strings,
}: {
  /** A label of ours, or a parameter's own name. */
  name: string | Part;
  part: Part | null;
  strings: IslandStrings;
}) {
  const s = strings.url;
  const c = strings.common;
  const broken = (typeof name !== 'string' && !name.decoded) || part?.decoded === false;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-1 border-b border-scribe px-4 py-2.5 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_auto]">
      <dt className={`min-w-0 ${typeof name === 'string' ? 'ud-legend text-faint' : 'ud-force text-xs break-all text-key'}`}>
        {typeof name === 'string' ? name : name.text || s.noName}
      </dt>
      <dd className="col-start-1 min-w-0 sm:col-start-2">
        {part?.text ? (
          <span className="ud-force text-xs break-all whitespace-pre-wrap text-chalk">
            {part.text.slice(0, MAX_VALUE)}
            {part.text.length > MAX_VALUE && ' …'}
          </span>
        ) : (
          <span className="text-xs text-faint">{part ? s.empty : s.noValue}</span>
        )}
        {broken && <span className="mt-1 block text-xs text-warn">{s.unreadable}</span>}
      </dd>
      <dd className="col-start-2 row-span-2 row-start-1 sm:col-start-3">
        <CopyButton
          text={part?.text ?? ''}
          label={c.copy}
          copiedLabel={c.copied}
          title={c.copyTitle}
        />
      </dd>
    </div>
  );
}
