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

export interface Token {
  type: 'punct' | 'string' | 'scalar' | 'line' | 'block' | 'unterminated';
  from: number;
  to: number;
  /** A line break separates this token from the one before it. */
  newlineBefore: boolean;
}

export function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  const pattern =
    /(\s+)|(\/\/[^\r\n]*)|(\/\*[\s\S]*?\*\/)|(\/\*[\s\S]*)|("(?:\\.|[^"\\\r\n])*"?)|([{}[\],:])|([^\s{}[\],:"/]+|\/)/g;
  let newlineBefore = false;
  for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
    if (match[1] !== undefined) {
      newlineBefore ||= match[1].includes('\n');
      continue;
    }
    const type = match[2]
      ? 'line'
      : match[3]
        ? 'block'
        : match[4]
          ? 'unterminated'
          : match[5]
            ? 'string'
            : match[6]
              ? 'punct'
              : 'scalar';
    tokens.push({ type, from: match.index, to: pattern.lastIndex, newlineBefore });
    newlineBefore = false;
  }
  return tokens;
}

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

export function analyse(text: string): Analysis {
  // Most documents have neither, and can be megabytes: skip the tokenizer.
  if (!text.includes('/') && !/,\s*[\]}]/.test(text)) {
    return { clean: text, comments: [], trailingCommas: [] };
  }

  const comments: Range[] = [];
  const trailingCommas: Range[] = [];
  let before = '';
  let comma: Token | null = null;

  for (const token of tokenize(text)) {
    if (token.type === 'line' || token.type === 'block') {
      comments.push({ from: token.from, to: token.to });
      continue;
    }
    const first = text[token.from]!;
    if (comma && (first === '}' || first === ']')) {
      trailingCommas.push({ from: comma.from, to: comma.to });
    }
    /* A comma only "trails" if a value came before it: `[,]` and `[1,,]` stay
       the errors they are. */
    comma = first === ',' && !['', '[', '{', ',', ':'].includes(before) ? token : null;
    before = first;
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
