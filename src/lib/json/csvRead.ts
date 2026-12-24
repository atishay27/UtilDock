/**
 * The CSV reader. Apart from `csv.ts` so that the page can ask which delimiter a
 * guess would pick without pulling the JSON parser in after it.
 */

export type Delimiter = ',' | ';' | '\t';

interface Table {
  rows: string[][];
  /** The source line each row starts on. */
  lines: number[];
  blankLines: number;
  strayQuotes: number;
  unclosed: { line: number; column: number } | null;
}

/**
 * RFC 4180, reading LF and CR line ends as well as CRLF. It is lenient where
 * that loses nothing: a quote in the middle of a cell is a character, and text
 * after a closing quote is kept and counted.
 */
export function readCsv(text: string, delimiter: string, limit = Infinity): Table {
  const table: Table = { rows: [], lines: [], blankLines: 0, strayQuotes: 0, unclosed: null };
  const separator = delimiter.charCodeAt(0);
  const { length } = text;
  let at = text.charCodeAt(0) === 0xfeff ? 1 : 0;
  let line = 1;
  let lineStart = 0;

  while (at < length && table.rows.length < limit) {
    const startLine = line;
    const row: string[] = [];
    let quoted = false;

    for (;;) {
      let value = '';
      if (text.charCodeAt(at) === 34) {
        quoted = true;
        const opened = at;
        let from = at + 1;
        for (;;) {
          const end = text.indexOf('"', from);
          if (end === -1) {
            table.unclosed = { line, column: opened - lineStart + 1 };
            return table;
          }
          value += text.slice(from, end);
          at = end + 1;
          if (text.charCodeAt(at) !== 34) break;
          value += '"';
          from = at + 1;
        }
        const breaks = /\r\n?|\n/g;
        const inside = text.slice(opened, at);
        while (breaks.exec(inside)) {
          line++;
          lineStart = opened + breaks.lastIndex;
        }
      }

      const from = at;
      for (; at < length; at++) {
        const code = text.charCodeAt(at);
        if (code === separator || code === 10 || code === 13) break;
      }
      if (at > from) {
        if (from > 0 && text.charCodeAt(from - 1) === 34) table.strayQuotes++;
        value += text.slice(from, at);
      }
      row.push(value);
      if (at < length && text.charCodeAt(at) === separator) at++;
      else break;
    }

    if (at < length) {
      at += text.charCodeAt(at) === 13 && text.charCodeAt(at + 1) === 10 ? 2 : 1;
      line++;
      lineStart = at;
    }
    if (row.length === 1 && row[0] === '' && !quoted) table.blankLines++;
    else {
      table.rows.push(row);
      table.lines.push(startLine);
    }
  }
  return table;
}

/**
 * The delimiter that splits the opening rows most evenly. A tie goes to the
 * rarer character: "1,5;2,5" splits evenly on both, and is not three columns.
 */
export function detectDelimiter(text: string): Delimiter {
  const head = text.slice(0, 65_536);
  let best: Delimiter = ',';
  let bestScore = 0;
  for (const delimiter of ['\t', ';', ','] as const) {
    const { rows } = readCsv(head, delimiter, 50);
    // The cut may have fallen in the middle of the last row.
    if (head.length < text.length && rows.length > 1) rows.pop();
    const width = rows[0]?.length ?? 0;
    if (width < 2) continue;
    const score = rows.filter((row) => row.length === width).length / rows.length;
    if (score > bestScore) {
      best = delimiter;
      bestScore = score;
    }
  }
  return best;
}
