/**
 * JSON to CSV and back.
 *
 * Neither direction goes through JavaScript numbers or objects. `JSON.parse`
 * rounds 9007199254740993, moves a key like "10" ahead of the ones written before
 * it, and an object would treat `__proto__` specially. So JSON is read from its
 * source text once `parseJson` has accepted it, and written as text too.
 */

import { detectDelimiter, readCsv, type Delimiter } from './csvRead';
import { parseJson } from './parse';
import type { Extras, JsonError } from './types';

export type { Delimiter };

export interface CsvOptions {
  direction: 'to-csv' | 'to-json';
  /** What to write between cells. */
  delimiter: Delimiter;
  /** What to split on when reading. */
  readDelimiter: Delimiter | 'auto';
  /** Write the column names first; read the first row as column names. */
  header: boolean;
  /** Reading: turn columns that are entirely numbers, or true and false, into those. */
  types: boolean;
  /** Writing: put an apostrophe before text a spreadsheet would run as a formula. */
  guard: boolean;
}

/** Everything the result does not make obvious. A count of 0 means it did not happen. */
export interface CsvNotes {
  /** Column names that were missing or taken. `sample` holds the first few. */
  renamed: { count: number; sample: { from: string; to: string }[] };
  /** Rows whose cell count differs from the first row's, by source line. */
  ragged: { count: number; sample: number[] };
  blankLines: number;
  /** Cells with text after their closing quote. */
  strayQuotes: number;
  /** Text cells a spreadsheet would run as a formula. */
  formulas: number;
  /** Items of a list of objects that were not objects themselves. */
  mixed: number;
  /** Keys written twice in one object, whose earlier value was dropped. */
  duplicates: number;
  /** Characters lost before they got here, by reading a file that is not UTF-8. */
  undecodable: number;
}

export type CsvResult =
  | {
      ok: true;
      output: string;
      rows: number;
      columns: number;
      /** The one used, so an automatic choice can be shown. */
      delimiter: Delimiter;
      extras: Extras;
      notes: CsvNotes;
    }
  | { ok: false; fault: 'syntax'; error: JsonError }
  | { ok: false; fault: 'unclosed'; line: number; column: number }
  | { ok: false; fault: 'too-large' };

const SAMPLE = 5;
/** A list whose items share no keys makes a table far bigger than the document. */
const MAX_CELLS = 20_000_000;

/** What spreadsheets read as the start of a formula, full-width forms included. */
const FORMULA = /^[=+\-@\t\r\n＝＋－＠]/;

function emptyNotes(text: string): CsvNotes {
  return {
    renamed: { count: 0, sample: [] },
    ragged: { count: 0, sample: [] },
    blankLines: 0,
    strayQuotes: 0,
    formulas: 0,
    mixed: 0,
    duplicates: 0,
    undecodable: text.includes('\uFFFD') ? text.split('\uFFFD').length - 1 : 0,
  };
}

/** Hands out column names, never the same one twice. */
class Names {
  private used = new Set<string>();
  /** Where to carry on numbering each name: a minified file can repeat one 100,000 times. */
  private next = new Map<string, number>();
  constructor(
    private notes: CsvNotes,
    /** Names that appear in the source, which a made-up one must not take. */
    private reserved = new Set<string>(),
  ) {}

  take(wanted: string, fallback = wanted): string {
    let name = wanted || fallback;
    if (this.used.has(name) || (name !== wanted && this.reserved.has(name))) {
      const base = name;
      let n = this.next.get(base) ?? 2;
      while (this.used.has(`${base}_${n}`) || this.reserved.has(`${base}_${n}`)) n++;
      this.next.set(base, n + 1);
      name = `${base}_${n}`;
    }
    this.used.add(name);
    if (name !== wanted) {
      this.notes.renamed.count++;
      if (this.notes.renamed.sample.length < SAMPLE) {
        this.notes.renamed.sample.push({ from: wanted, to: name });
      }
    }
    return name;
  }
}

export function convertCsv(text: string, options: CsvOptions): CsvResult {
  try {
    return options.direction === 'to-csv' ? toCsv(text, options) : toJson(text, options);
  } catch (cause) {
    // The engine ran out of stack or of string length.
    if (cause instanceof RangeError) return { ok: false, fault: 'too-large' };
    throw cause;
  }
}

// --- JSON to CSV -------------------------------------------------------------

/** Reads text already known to be valid JSON, so it checks nothing. */
class Reader {
  at = 0;
  constructor(readonly text: string) {}

  /** The next character that is not whitespace, without consuming it. */
  peek(): string {
    while (this.text.charCodeAt(this.at) <= 32) this.at++;
    return this.text[this.at]!;
  }

  /** The next string, number or word, exactly as written. */
  raw(): string {
    const from = this.at;
    if (this.peek() === '"') {
      this.at++;
      for (let code = this.text.charCodeAt(this.at); code !== 34; code = this.text.charCodeAt(this.at)) {
        this.at += code === 92 ? 2 : 1;
      }
      this.at++;
    } else {
      while (this.at < this.text.length && !/[\s,:\]}]/.test(this.text[this.at]!)) this.at++;
    }
    return this.text.slice(from, this.at).trimStart();
  }

  string(): string {
    const raw = this.raw();
    return raw.includes('\\') ? (JSON.parse(raw) as string) : raw.slice(1, -1);
  }

  /** A whole array or object with the whitespace between its parts removed. */
  compact(): string {
    const parts: string[] = [];
    let depth = 0;
    do {
      const char = this.peek();
      if ('[]{},:'.includes(char)) {
        depth += char === '[' || char === '{' ? 1 : char === ']' || char === '}' ? -1 : 0;
        parts.push(char);
        this.at++;
      } else {
        parts.push(this.raw());
      }
    } while (depth > 0);
    return parts.join('');
  }

  /** Calls `each` with the reader at every item of the array or object here. */
  items(each: () => void) {
    this.peek();
    this.at++;
    for (let char = this.peek(); char !== ']' && char !== '}'; char = this.peek()) {
      if (char === ',') this.at++;
      else each();
    }
    this.at++;
  }
}

function toCsv(source: string, options: CsvOptions): CsvResult {
  const parsed = parseJson(source);
  if (!parsed.ok) return { ok: false, fault: 'syntax', error: parsed.error };

  const notes = emptyNotes(source);
  const { delimiter } = options;
  const reader = new Reader(parsed.clean);

  const text = (value: string) => {
    if (!FORMULA.test(value)) return value;
    notes.formulas++;
    return options.guard ? `'${value}` : value;
  };
  /** A value that fills one cell. Null and a missing key both leave it empty. */
  const cell = () => {
    const char = reader.peek();
    if (char === '"') return text(reader.string());
    if (char === '[' || char === '{') return reader.compact();
    const raw = reader.raw();
    return raw === 'null' ? '' : raw;
  };

  const { value } = parsed;
  const list: unknown[] = Array.isArray(value) ? value : [value];
  const rows: string[][] = [];
  let header: string[] | null = null;
  let width = 0;

  if (list.length > 0 && list.every(Array.isArray)) {
    // Already a table: its first row is whatever the author put there.
    reader.items(() => {
      const row: string[] = [];
      reader.items(() => row.push(cell()));
      width = Math.max(width, row.length);
      rows.push(row);
    });
  } else {
    const names = new Names(notes);
    const columns = new Map<string, number>();
    const labels: string[] = [];
    /* Columns are told apart by path, not by label: {"a.b": 1, "a": {"b": 2}}
       has two, and both would be called a.b. */
    const column = (path: string, label: string) => {
      let index = columns.get(path);
      if (index === undefined) {
        index = labels.length;
        columns.set(path, index);
        labels.push(names.take(label));
      }
      return index;
    };
    const fill = (row: string[], path: string, prefix: string) => {
      const seen = new Set<string>();
      /** Keys whose value here became columns of its own. */
      const nested = new Set<string>();
      reader.items(() => {
        const key = reader.string();
        reader.peek();
        reader.at++; // the colon
        // Quoted, so that no key can pass for a path of two.
        const here = path + JSON.stringify(key);
        if (seen.has(key)) {
          // The last one wins, as it does for JSON.parse.
          notes.duplicates++;
          if (nested.delete(key)) {
            for (const [other, index] of columns) if (other.startsWith(here)) delete row[index];
          } else delete row[columns.get(here)!];
        }
        seen.add(key);
        const label = prefix + key;
        if (reader.peek() === '{') {
          const from = reader.at;
          reader.at++;
          const empty = reader.peek() === '}';
          reader.at = from;
          if (!empty) {
            nested.add(key);
            return fill(row, here, `${label}.`);
          }
        }
        row[column(here, label)] = cell();
      });
    };
    const item = () => {
      const row: string[] = [];
      if (reader.peek() === '{') fill(row, '', '');
      else {
        notes.mixed++;
        row[column('value', 'value')] = cell();
      }
      rows.push(row);
    };
    if (Array.isArray(value)) reader.items(item);
    else item();

    // A plain list of values is not a mixture of anything.
    if (notes.mixed === rows.length) notes.mixed = 0;
    width = labels.length;
    if (options.header && width > 0) header = labels.map(text);
  }

  if (rows.length * width > MAX_CELLS) return { ok: false, fault: 'too-large' };

  const quote = (value: string) =>
    /["\r\n]|^\s|\s$/.test(value) || value.includes(delimiter)
      ? `"${value.replace(/"/g, '""')}"`
      : value;
  const line = (row: string[]) => {
    // A lone empty cell would be a blank line, which readers skip.
    if (width === 1 && !row[0]) return '""';
    let out = '';
    for (let i = 0; i < width; i++) {
      if (i > 0) out += delimiter;
      const value = row[i];
      if (value) out += quote(value);
    }
    return out;
  };

  const lines = width === 0 ? [] : (header ? [header, ...rows] : rows).map(line);
  return {
    ok: true,
    output: lines.join('\r\n'),
    rows: width === 0 ? 0 : rows.length,
    columns: width,
    delimiter,
    extras: parsed.extras,
    notes,
  };
}

// --- CSV to JSON -------------------------------------------------------------

/**
 * True only when the number says everything the text did. 007, +91, 1.50, 1e5 and
 * integers past 2^53 all fail, because reading them back would give something else.
 */
function isExactNumber(value: string): boolean {
  if (!/^-?\d+(\.\d+)?$/.test(value)) return false;
  const number = Number(value);
  return String(number) === value && (!Number.isInteger(number) || Number.isSafeInteger(number));
}

type Kind = 'text' | 'number' | 'boolean';

/** A column has one type, so `10001` stays text when the row below it is `02134`. */
function columnKinds(rows: string[][]): (Kind | undefined)[] {
  const kinds: (Kind | undefined)[] = [];
  for (const row of rows) {
    // Over the cells there are, not the widest row's: one stray row can be huge.
    row.forEach((value, index) => {
      const kind = kinds[index];
      if (!value || kind === 'text') return;
      const here: Kind = /^(true|false)$/i.test(value)
        ? 'boolean'
        : isExactNumber(value)
          ? 'number'
          : 'text';
      kinds[index] = kind && kind !== here ? 'text' : here;
    });
  }
  return kinds;
}

function toJson(source: string, options: CsvOptions): CsvResult {
  const notes = emptyNotes(source);
  const delimiter =
    options.readDelimiter === 'auto' ? detectDelimiter(source) : options.readDelimiter;
  const table = readCsv(source, delimiter);
  if (table.unclosed) return { ok: false, fault: 'unclosed', ...table.unclosed };
  notes.blankLines = table.blankLines;
  notes.strayQuotes = table.strayQuotes;

  const { rows, lines } = table;
  const expected = rows[0]?.length ?? 0;
  let width = 0;
  rows.forEach((row, index) => {
    width = Math.max(width, row.length);
    if (row.length === expected) return;
    notes.ragged.count++;
    if (notes.ragged.sample.length < SAMPLE) notes.ragged.sample.push(lines[index]!);
  });

  const first = options.header ? rows.shift() : undefined;
  let keys: string[] | null = null;
  if (first) {
    const names = new Names(notes, new Set(first));
    keys = [];
    for (let i = 0; i < width; i++) {
      keys.push(`${JSON.stringify(names.take(first[i] ?? '', `column_${i + 1}`))}: `);
    }
  }

  const kinds = options.types ? columnKinds(rows) : [];
  const value = (text: string, index: number) => {
    const kind = kinds[index] ?? 'text';
    if (kind === 'text') return JSON.stringify(text);
    return text === '' ? 'null' : kind === 'boolean' ? text.toLowerCase() : text;
  };

  /* A short row leaves its missing keys out: a cell that is not there is not an
     empty one. */
  const items = rows.map((row) =>
    keys
      ? `  {\n${row.map((text, i) => `    ${keys[i]}${value(text, i)}`).join(',\n')}\n  }`
      : `  [${row.map(value).join(', ')}]`,
  );

  return {
    ok: true,
    output: items.length ? `[\n${items.join(',\n')}\n]` : '[]',
    rows: items.length,
    columns: width,
    delimiter,
    extras: { comments: 0, trailingCommas: 0 },
    notes,
  };
}
