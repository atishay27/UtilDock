/**
 * Comments and trailing commas: the two departures from strict JSON the tools
 * accept (the `tsconfig.json` dialect).
 *
 * Nothing here parses. `analyse` blanks the extras with spaces, keeping every
 * newline, so `JSON.parse` reads the result and every offset, line and column it
 * reports still points at the same place in what the visitor typed.
 *
 * Dependency-free on purpose: the editor imports it on the main thread.
 */

export interface Range {
  from: number;
  to: number;
}

export interface Analysis {
  /** Same length as the input, with comments and trailing commas blanked. */
  clean: string;
  comments: Range[];
  trailingCommas: Range[];
}

/** Where the string opening at `from` ends. A line break ends it too: it is broken. */
function endOfString(text: string, from: number): number {
  for (let at = from + 1; at < text.length; at++) {
    const code = text.charCodeAt(at);
    if (code === 34 /* " */) return at + 1;
    if (code === 10 || code === 13) return at;
    if (code === 92 /* a backslash */) {
      const next = text.charCodeAt(at + 1);
      if (!(next >= 0) || next === 10 || next === 13 || next === 0x2028 || next === 0x2029) return at;
      at++;
    }
  }
  return text.length;
}

export function analyse(text: string): Analysis {
  // Most documents have neither, and can be megabytes.
  if (!text.includes('/') && !/,\s*[\]}]/.test(text)) {
    return { clean: text, comments: [], trailingCommas: [] };
  }

  const comments: Range[] = [];
  const trailingCommas: Range[] = [];
  /** The last character that was neither space nor comment, however long its token. */
  let before = 0;
  /** A comma that will be a trailing one if a closing bracket comes next, or -1. */
  let comma = -1;

  for (let at = 0; at < text.length; ) {
    const code = text.charCodeAt(at);
    if (code <= 32 || (code > 127 && /\s/.test(text[at]!))) {
      at++;
      continue;
    }
    const from = at;
    if (code === 47 /* / */) {
      const kind = text.charCodeAt(at + 1);
      if (kind === 47) {
        while (at < text.length && text.charCodeAt(at) !== 10 && text.charCodeAt(at) !== 13) at++;
        comments.push({ from, to: at });
        continue;
      }
      const close = kind === 42 /* * */ ? text.indexOf('*/', at + 2) : -1;
      if (close >= 0) {
        at = close + 2;
        comments.push({ from, to: at });
        continue;
      }
      // One that is never closed is left for the parser to report.
      if (kind === 42) break;
    }
    if (comma >= 0 && (code === 125 /* } */ || code === 93) /* ] */) {
      trailingCommas.push({ from: comma, to: comma + 1 });
    }
    /* A comma only "trails" if a value came before it: `[,]` and `[1,,]` stay
       the errors they are. */
    comma = code === 44 /* , */ && !'\0[{,:'.includes(String.fromCharCode(before)) ? at : -1;
    before = code;
    at = code === 34 /* " */ ? endOfString(text, at) : at + 1;
  }

  let clean = '';
  let last = 0;
  for (const { from, to } of [...comments, ...trailingCommas].sort((a, b) => a.from - b.from)) {
    clean += text.slice(last, from) + text.slice(from, to).replace(/[^\r\n]/g, ' ');
    last = to;
  }
  return { clean: clean + text.slice(last), comments, trailingCommas };
}

/**
 * Delete the extras and leave everything else as written. A line that held only
 * a comment goes with it.
 */
export function toStrictJson(text: string): string {
  const { comments, trailingCommas } = analyse(text);
  // NUL cannot appear in a document that parses, so it is a safe marker.
  let marked = '';
  let last = 0;
  for (const { from, to } of [...comments, ...trailingCommas].sort((a, b) => a.from - b.from)) {
    marked += `${text.slice(last, from)}\0`;
    last = to;
  }
  marked += text.slice(last);

  return marked
    .split('\n')
    .flatMap((line) => {
      if (!line.includes('\0')) return [line];
      const cleaned = line
        .replace(/^([ \t]*)(?:\0[ \t]*)+/, '$1')
        .replace(/[ \t]*\0/g, '')
        .replace(/[ \t]+(\r?)$/, '$1');
      return cleaned.trim() ? [cleaned] : [];
    })
    .join('\n');
}
