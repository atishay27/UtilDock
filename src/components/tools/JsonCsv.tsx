import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactCodeMirrorRef } from '@uiw/react-codemirror';

import { JsonEditor, type Marker } from '../JsonEditor';
import { Share } from '../Share';
import { TidyControl } from '../Tidy';
import { Button, CopyButton, Empty, FileButton, Panel, Select, Status, Toggle, Segmented } from '../ui';
import { downloadText, useDebounced, useFileDrop, usePersistentState } from '../../lib/hooks';
import { useJsonWorker } from '../../lib/useJsonWorker';
import { useTidy } from '../../lib/useTidy';
import { errorText, looseNotice } from '../../lib/json/notice';
import { detectDelimiter } from '../../lib/json/csvRead';
import type { CsvNotes, CsvOptions, CsvResult, Delimiter } from '../../lib/json/csv';
import { SAMPLE_CSV, SAMPLE_ROWS } from '../../lib/json/samples';
import { formatBytes, positionToOffset } from '../../lib/json/types';
import { fill, plural } from '../../lib/i18n/format';
import type { IslandStrings } from '../../lib/i18n/ui/en';

const DEFAULTS: CsvOptions = {
  direction: 'to-csv',
  delimiter: ',',
  readDelimiter: 'auto',
  header: true,
  types: true,
  guard: false,
};

const DELIMITERS: Delimiter[] = [',', ';', '\t'];
const ACCEPT = '.json,.jsonc,.csv,.tsv,.txt,application/json,text/csv,text/plain';

/** The delimiter a swap wrote, and the first line of what it wrote it in. */
interface Written {
  delimiter: Delimiter;
  line: string;
}
type Stored = CsvOptions & { written?: Written };

const firstLine = (text: string) => /^[^\r\n]*/.exec(text)![0];

/** Opens like a JSON object or array, comments allowed before it. */
const looksJson = (text: string) => {
  /* One space or comment at a time. A single repeating pattern retries every way
     of dividing a row of slashes, and freezes the page. */
  const skip = /\s+|\/\/[^\n]*|\/\*[^]*?\*\//y;
  let at = 0;
  while (skip.test(text)) at = skip.lastIndex;
  return /^(?:\{\s*["}/]|\[\s*(?:["{[\]/\d-]|true|false|null))/.test(text.slice(at));
};

/** Options from storage or from somebody else's link: keep only what is valid. */
function readOptions(raw: unknown): Stored {
  const given = (raw && typeof raw === 'object' ? raw : {}) as Partial<Stored>;
  const flag = (key: 'header' | 'types' | 'guard') =>
    typeof given[key] === 'boolean' ? given[key] : DEFAULTS[key];
  return {
    direction: given.direction === 'to-json' ? 'to-json' : 'to-csv',
    delimiter: DELIMITERS.includes(given.delimiter!) ? given.delimiter! : DEFAULTS.delimiter,
    readDelimiter: DELIMITERS.includes(given.readDelimiter as Delimiter)
      ? given.readDelimiter!
      : DEFAULTS.readDelimiter,
    header: flag('header'),
    types: flag('types'),
    guard: flag('guard'),
    written:
      DELIMITERS.includes(given.written?.delimiter as Delimiter) &&
      typeof given.written?.line === 'string'
        ? given.written
        : undefined,
  };
}

function parseOptions(text: string): Stored {
  try {
    return readOptions(JSON.parse(text));
  } catch {
    return DEFAULTS;
  }
}

/** `strings` is a prop, never an import: see JsonFormatter. */
export default function JsonCsv({ lang, strings }: { lang: string; strings: IslandStrings }) {
  const s = strings.csv;
  const c = strings.common;
  const [input, setInput, inputReady] = usePersistentState('utildock:json-csv:input', '');
  const [stored, setStored, optionsReady] = usePersistentState<Stored>(
    'utildock:json-csv:options',
    DEFAULTS,
  );
  const [autoTidy, setAutoTidy] = usePersistentState('utildock:json-csv:autotidy', true);
  const options = useMemo(() => readOptions(stored), [stored]);
  const set = (change: Partial<Stored>) => setStored({ ...options, ...change });
  const toCsv = options.direction === 'to-csv';

  /* Debounced as one: the text and the direction can change together, and the
     old text must not be converted the new way. */
  const job = useMemo(() => {
    const { written, ...chosen } = options;
    /* Only while the input still opens as the swap left it: another file is
       read on its own terms. A delimiter picked by hand comes first. */
    if (written && chosen.readDelimiter === 'auto' && firstLine(input) === written.line) {
      chosen.readDelimiter = written.delimiter;
    }
    return { input, options: chosen as CsvOptions };
  }, [input, options]);
  const debounced = useDebounced(job, 180);

  /* The remembered line is a copy of the document's, so it is kept no longer
     than the document still opens with it. */
  useEffect(() => {
    if (!inputReady || !optionsReady) return;
    if (options.written && firstLine(input) !== options.written.line) {
      setStored({ ...options, written: undefined });
    }
  }, [input, options, inputReady, optionsReady, setStored]);
  const [latest, setLatest] = useState<{ job: typeof job; result: CsvResult } | null>(null);

  const run = useJsonWorker();
  const editor = useRef<ReactCodeMirrorRef>(null);
  /* For JSON only. CSV text goes through `replace` and `change`, which never tidy. */
  const tidy = useTidy({
    text: input,
    setText: setInput,
    view: () => editor.current?.view,
    run,
    lane: 'input',
    auto: autoTidy,
    options: { indent: '2' },
  });

  useEffect(() => {
    if (!debounced.input.trim()) {
      setLatest(null);
      return;
    }
    void run({ op: 'csv', text: debounced.input, options: debounced.options }).then(({ result }) =>
      setLatest({ job: debounced, result }),
    );
  }, [debounced, run]);

  /* A file's name says which way it goes; pasted text does not. */
  const receive = (text: string, filename: string) => {
    const direction = /\.(csv|tsv)$/i.test(filename)
      ? 'to-json'
      : /\.jsonc?$/i.test(filename)
        ? 'to-csv'
        : options.direction;
    if (direction === 'to-csv') tidy.load(text);
    else tidy.replace(text);
    if (direction !== options.direction) set({ direction });
  };
  const { isOver, dropHandlers } = useFileDrop(receive);

  const isEmpty = !input.trim();
  /* The last result stays up while the next is worked out, but never one from
     the other direction, and never described as the answer to newer text. */
  const outcome =
    !isEmpty && latest?.job.options.direction === options.direction ? latest : null;
  const settled = outcome?.job === job;

  const done = outcome?.result.ok ? outcome.result : null;
  const failure = outcome && !outcome.result.ok ? outcome.result : null;
  const output = done?.output ?? '';
  const outputExtension = !toCsv ? 'json' : options.delimiter === '\t' ? 'tsv' : 'csv';

  const failureText = !failure
    ? ''
    : failure.fault === 'syntax'
      ? errorText(c, failure.error)
      : failure.fault === 'unclosed'
        ? fill(s.unclosed, { line: failure.line, column: failure.column })
        : s.tooLarge;

  const markers: Marker[] = useMemo(() => {
    if (!failure || !settled || failure.fault === 'too-large') return [];
    const { line, column } = failure.fault === 'syntax' ? failure.error : failure;
    // The editor holds every line end as one character.
    const text = input.replace(/\r\n?/g, '\n');
    const at = Math.max(0, Math.min(positionToOffset(text, line, column), text.length - 1));
    return [{ from: at, to: at + 1, message: failureText }];
  }, [failure, settled, input, failureText]);

  const notice = looseNotice(lang, c, done?.extras);
  const verdict = (() => {
    if (isEmpty) return { tone: 'idle' as const, text: toCsv ? strings.formatter.idle : s.idle };
    if (toCsv && tidy.error) return { tone: 'error' as const, text: errorText(c, tidy.error) };
    if (!settled) return { tone: 'idle' as const, text: strings.validator.checking };
    if (failure) return { tone: 'error' as const, text: failureText };
    if (notice) return { tone: 'warn' as const, text: notice };
    return { tone: 'ok' as const, text: toCsv ? c.validJson : s.read };
  })();

  const names: Record<Delimiter, string> = {
    ',': s.comma,
    ';': s.semicolon,
    '\t': strings.formatter.tab,
  };
  const notes = done ? describe(done.notes, outcome!.job.options, lang, s) : [];
  const nothing = done && toCsv && done.rows === 0;

  /* What the last crossing replaced. A conversion cannot always be undone by
     converting back, so going back to it unedited returns the original. Memory
     only: it is document text. */
  const crossed = useRef<{ original: string; became: string; from: Stored } | null>(null);

  /* The result becomes the input, to be converted back. */
  const takeResult = () => {
    crossed.current = { original: input, became: output, from: options };
    tidy.replace(output);
    /* The delimiter just written is known. Name it when a fresh guess would get
       it wrong. */
    set(
      toCsv
        ? {
            direction: 'to-json',
            readDelimiter: 'auto',
            written:
              detectDelimiter(output) === options.delimiter
                ? undefined
                : { delimiter: options.delimiter, line: firstLine(output) },
          }
        : { direction: 'to-csv' },
    );
  };

  /* A change of direction asked for before the result was ready. */
  const [pending, setPending] = useState<{
    direction: CsvOptions['direction'];
    input: string;
  } | null>(null);

  /* Changing direction takes the result across, or the editors would hold each
     other's format. The text stays put when there is nothing to take, or when it
     is JSON that was pasted on the CSV side and so is already what is wanted. */
  const turn = (direction: CsvOptions['direction']) => {
    setPending(null);
    if (direction === options.direction) return;
    tidy.forget();
    const back = crossed.current;
    if (back && back.became === input && back.from.direction === direction) {
      crossed.current = null;
      tidy.replace(back.original);
      set({ direction, readDelimiter: back.from.readDelimiter, written: back.from.written });
    } else if (isEmpty || (!toCsv && looksJson(input))) set({ direction });
    else if (!settled) setPending({ direction, input });
    /* No rows would put `[]` or nothing over what was typed. */
    else if (done && done.rows > 0) takeResult();
    else set({ direction });
  };

  useEffect(() => {
    if (!pending) return;
    if (pending.input !== input) setPending(null);
    else if (settled) turn(pending.direction);
  }, [pending, input, settled]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border border-scribe-strong bg-bench px-3 py-2">
        <Segmented
          label={s.direction}
          value={options.direction}
          onChange={turn}
          options={[
            { value: 'to-csv', text: 'JSON → CSV' },
            { value: 'to-json', text: 'CSV → JSON' },
          ]}
        />

        {toCsv ? (
          <Select
            label={s.delimiter}
            value={options.delimiter}
            onChange={(event) => set({ delimiter: event.target.value as Delimiter })}
          >
            {DELIMITERS.map((delimiter) => (
              <option key={delimiter} value={delimiter}>
                {names[delimiter]}
              </option>
            ))}
          </Select>
        ) : (
          <Select
            label={s.delimiter}
            value={options.readDelimiter}
            onChange={(event) =>
              set({
                readDelimiter: event.target.value as CsvOptions['readDelimiter'],
                written: undefined,
              })
            }
          >
            <option value="auto">
              {done && options.readDelimiter === 'auto'
                ? fill(s.autoFound, { name: names[done.delimiter] })
                : s.auto}
            </option>
            {DELIMITERS.map((delimiter) => (
              <option key={delimiter} value={delimiter}>
                {names[delimiter]}
              </option>
            ))}
          </Select>
        )}

        <Toggle
          checked={options.header}
          onChange={(header) => set({ header })}
          title={toCsv ? s.headerWriteTitle : s.headerReadTitle}
        >
          {s.header}
        </Toggle>
        {toCsv ? (
          <Toggle checked={options.guard} onChange={(guard) => set({ guard })} title={s.guardTitle}>
            {s.guard}
          </Toggle>
        ) : (
          <Toggle checked={options.types} onChange={(types) => set({ types })} title={s.typesTitle}>
            {s.types}
          </Toggle>
        )}

        <span className="ml-auto">
          <Button
            icon="convert"
            onClick={takeResult}
            disabled={!output || !settled}
            title={s.swapTitle}
          >
            {s.swap}
          </Button>
        </span>
      </div>

      <div className="grid gap-4 lg:h-[calc(100vh-22rem)] lg:min-h-[500px] lg:grid-cols-2 lg:grid-rows-[auto_minmax(0,1fr)_auto]">
        {/* gap-y-0: a subgrid inherits the row gap, which would float the notes
            and the editors away from their panel's edges. */}
        <Panel
          title={toCsv ? 'JSON' : 'CSV'}
          aligned
          highlighted={isOver}
          dropHandlers={dropHandlers}
          dropLabel={c.dropHere}
          strikeKey={tidy.landed}
          className="min-h-[300px] lg:gap-y-0"
          actions={
            <>
              <Share
                /* No settings with an empty document: they are not work to give back. */
                /* `job.options`, never `options`: a link must not carry what is
                   remembered about a swap. */
                current={{ a: input, b: isEmpty ? undefined : JSON.stringify(job.options) }}
                onLoad={(d) => {
                  tidy.replace(d.a);
                  if (d.b) setStored({ ...parseOptions(d.b), written: undefined });
                }}
                ready={inputReady && optionsReady}
                strings={strings}
              />
              <FileButton onText={receive} label={c.load} title={c.loadTitle} accept={ACCEPT} />
              <Button
                icon="sparkle"
                onClick={() => tidy.change(toCsv ? SAMPLE_ROWS : SAMPLE_CSV)}
                title={c.sampleTitle}
              >
                {c.sample}
              </Button>
              <Button icon="trash" variant="danger" onClick={() => tidy.replace('')} disabled={!input}>
                {c.clear}
              </Button>
            </>
          }
          footer={
            <>
              <span>{formatBytes(new Blob([input]).size)}</span>
              <Status tone={verdict.tone}>{verdict.text}</Status>
              {toCsv && (
                <TidyControl tidy={tidy} auto={autoTidy} onAuto={setAutoTidy} strings={strings} />
              )}
            </>
          }
        >
          <JsonEditor
            key={options.direction}
            language={toCsv ? 'json' : 'plain'}
            label={toCsv ? strings.formatter.inputLabel : s.inputLabel}
            value={input}
            onChange={tidy.change}
            onWholePaste={toCsv ? tidy.pasted : undefined}
            editorRef={editor}
            markers={markers}
            placeholder={toCsv ? strings.formatter.placeholder : s.placeholder}
          />
        </Panel>

        <Panel
          title={toCsv ? 'CSV' : 'JSON'}
          aligned
          strikeKey={output}
          className="min-h-[300px] lg:gap-y-0"
          footer={
            <>
              <span>{formatBytes(new Blob([output]).size)}</span>
              {done && (
                <span className="text-faint">
                  {plural(lang, s.rows, done.rows)} · {plural(lang, s.columns, done.columns)}
                </span>
              )}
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
                  onClick={() => downloadText(output, `${s.file}.${outputExtension}`)}
                  aria-label={c.download}
                  disabled={!output || !settled}
                  title={c.download}
                />
              </span>
            </>
          }
        >
          <div className="flex h-full flex-col">
            {notes.length > 0 && (
              <ul
                aria-label={s.notes}
                className="max-h-40 shrink-0 divide-y divide-scribe overflow-auto border-b border-scribe"
              >
                {notes.map((note) => (
                  <li key={note} className="px-4 py-2 text-sm leading-relaxed break-words text-temper">
                    {note}
                  </li>
                ))}
              </ul>
            )}
            <div className="min-h-0 flex-1">
              {nothing ? (
                <Empty icon="check-shield">{s.nothing}</Empty>
              ) : (
                <JsonEditor
                  key={options.direction}
                  language={toCsv ? 'plain' : 'json'}
                  label={toCsv ? s.outputLabel : s.jsonLabel}
                  value={output}
                  readOnly
                />
              )}
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}

/** One sentence for each thing the result does not show by itself. */
function describe(
  notes: CsvNotes,
  options: CsvOptions,
  lang: string,
  s: IslandStrings['csv'],
): string[] {
  const more = (count: number, shown: number) => (count > shown ? ' …' : '');
  const { renamed, ragged } = notes;
  return [
    notes.undecodable ? plural(lang, s.undecodable, notes.undecodable) : '',
    renamed.count
      ? plural(lang, s.renamed, renamed.count, {
          list:
            renamed.sample.map(({ from, to }) => `“${from}” → “${to}”`).join(', ') +
            more(renamed.count, renamed.sample.length),
        })
      : '',
    ragged.count
      ? plural(lang, s.ragged, ragged.count, {
          list: ragged.sample.join(', ') + more(ragged.count, ragged.sample.length),
        })
      : '',
    notes.duplicates ? plural(lang, s.duplicates, notes.duplicates) : '',
    notes.mixed ? plural(lang, s.mixed, notes.mixed) : '',
    notes.strayQuotes ? plural(lang, s.strayQuotes, notes.strayQuotes) : '',
    notes.blankLines ? plural(lang, s.blankLines, notes.blankLines) : '',
    notes.formulas
      ? plural(lang, options.guard ? s.guarded : s.formulas, notes.formulas)
      : '',
  ].filter(Boolean);
}
