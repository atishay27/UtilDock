/**
 * Smart fix: repair the common ways hand-written JSON is broken.
 *
 * Works by editing the original text, so layout and comments survive, and
 * reports every edit so the visitor can read them before accepting. A fix that
 * required assuming what was meant is flagged `guess`. When the document cannot
 * be followed, nothing is changed at all: there is no half-repair.
 */

import { analyse } from './comments';
import { offsetToPosition } from './types';

export type FixKind =
  | 'quotes'
  | 'key'
  | 'literal'
  | 'escape'
  | 'backslash'
  | 'comma'
  | 'colon'
  | 'close'
  | 'nonfinite'
  | 'text'
  | 'number'
  | 'extraComma';

export interface Fix {
  kind: FixKind;
  line: number;
  detail: string;
  guess: boolean;
}

export type RepairResult =
  | { ok: true; output: string; fixes: Fix[] }
  /** `tooDeep` when it was the size of the document that stopped the repair. */
  | { ok: false; line: number; column: number; tooDeep?: boolean };

interface Token {
  type: 'punct' | 'string' | 'word';
  from: number;
  to: number;
  text: string;
  newlineBefore: boolean;
}

class Stuck {
  constructor(readonly at: number) {}
}

const QUOTES: Record<string, string> = { '"': '"', "'": "'", '“': '””', '”': '”', '‘': '’', '’': '’' };
const NUMBER = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/;
const PLAIN = /^(true|false|null|-?\d+(\.\d+)?)$/;
/** A Map, because a plain object also answers to words like `constructor`. */
const LITERALS = new Map([
  ['True', 'true'],
  ['TRUE', 'true'],
  ['False', 'false'],
  ['FALSE', 'false'],
  ['None', 'null'],
  ['NULL', 'null'],
]);

function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  let newlineBefore = false;
  let at = 0;
  const push = (type: Token['type'], to: number) => {
    tokens.push({ type, from: at, to, text: text.slice(at, to), newlineBefore });
    newlineBefore = false;
    at = to;
  };

  while (at < text.length) {
    const char = text[at]!;
    if (/\s/.test(char)) {
      // A no-break space or a byte order mark is not JSON whitespace. Say where.
      if (!' \t\r\n'.includes(char)) throw new Stuck(at);
      newlineBefore ||= char === '\n';
      at++;
    } else if (text.startsWith('//', at)) {
      const end = text.indexOf('\n', at);
      at = end === -1 ? text.length : end;
    } else if (text.startsWith('/*', at)) {
      const end = text.indexOf('*/', at + 2);
      if (end === -1) throw new Stuck(at);
      newlineBefore ||= text.slice(at, end).includes('\n');
      at = end + 2;
    } else if ('{}[],:'.includes(char)) {
      push('punct', at + 1);
    } else if (char in QUOTES) {
      let end = at + 1;
      while (end < text.length && !QUOTES[char]!.includes(text[end]!)) {
        end += text[end] === '\\' ? 2 : 1;
      }
      if (end >= text.length) throw new Stuck(at);
      /* A string that runs over lines is believable only if it closes where a
         string should. Otherwise a quote is missing, and guessing where would
         swallow the fields in between. */
      if (text.slice(at, end).includes('\n') && !/^[ \t]*([,:}\]\r\n/]|$)/.test(text.slice(end + 1))) {
        throw new Stuck(at);
      }
      push('string', end + 1);
    } else {
      const stop = /[,:{}[\]"\r\n]|\/\/|\/\*/g;
      stop.lastIndex = at;
      let word = text.slice(at, stop.exec(text)?.index ?? text.length).trimEnd();
      // `1 2` is two values with a comma missing, not the text "1 2".
      const first = word.split(/\s+/)[0]!;
      if (PLAIN.test(first)) word = first;
      push('word', at + word.length);
    }
  }
  return tokens;
}

export function repairJson(source: string): RepairResult {
  const fail = (at: number): RepairResult => {
    const { line, column } = offsetToPosition(source, at);
    return { ok: false, line, column };
  };

  /* Every fix needs its line, and a big document can need a hundred thousand:
     counting from the top each time would take minutes. */
  const lineStarts = [0];
  for (let at = source.indexOf('\n'); at !== -1; at = source.indexOf('\n', at + 1)) {
    lineStarts.push(at + 1);
  }
  const lineAt = (at: number) => {
    let low = 0;
    let high = lineStarts.length;
    while (high - low > 1) {
      const middle = (low + high) >> 1;
      if (lineStarts[middle]! <= at) low = middle;
      else high = middle;
    }
    return low + 1;
  };

  const fixes: Fix[] = [];
  const edits: { from: number; to: number; insert: string }[] = [];
  const fix = (at: number, kind: FixKind, detail = '', guess = false) =>
    fixes.push({ kind, detail, guess, line: lineAt(at) });

  /** Rewrite a quoted string as a JSON one, noting why it had to change. */
  const string = (token: Token) => {
    const body = token.text.slice(1, -1);
    let out = '';
    let escaped = false;
    let backslash = false;
    for (let i = 0; i < body.length; i++) {
      const char = body[i]!;
      if (char === '\\') {
        const next = body[i + 1] ?? '';
        if (next === "'") out += "'";
        else if (/^(["\\/bfnrt]|u[0-9a-fA-F]{4})/.test(body.slice(i + 1))) out += char + next;
        else {
          out += `\\\\${next === '"' ? '\\"' : next}`;
          backslash = true;
        }
        i++;
      } else if (char === '"') {
        out += '\\"';
      } else if (char < ' ') {
        out += JSON.stringify(char).slice(1, -1);
        escaped = true;
      } else {
        out += char;
      }
    }
    const rewritten = `"${out}"`;
    if (rewritten === token.text) return;
    edits.push({ from: token.from, to: token.to, insert: rewritten });
    if (token.text[0] !== '"') fix(token.from, 'quotes');
    if (escaped) fix(token.from, 'escape');
    if (backslash) fix(token.from, 'backslash', '', true);
  };

  const value = (token: Token) => {
    if (token.type === 'string') return string(token);
    const word = token.text;
    if (NUMBER.test(word) || /^(true|false|null)$/.test(word)) return;

    let insert: string;
    const literal = LITERALS.get(word);
    if (literal) {
      insert = literal;
      fix(token.from, 'literal', `${word} → ${literal}`);
    } else if (/^(undefined|NaN|-?Infinity)$/.test(word)) {
      insert = 'null';
      fix(token.from, 'nonfinite', word, true);
    } else if (/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(word) && !/^[+-]?0\d/.test(word)) {
      // Edited as text: going through Number would round a long one.
      insert = word
        .replace(/^\+/, '')
        .replace(/^(-?)\./, '$10.')
        .replace(/\.(?=$|[eE])/, '');
      fix(token.from, 'number', `${word} → ${insert}`);
    } else {
      insert = JSON.stringify(word);
      fix(token.from, 'text', word, true);
    }
    edits.push({ from: token.from, to: token.to, insert });
  };

  try {
    const tokens = tokenize(source);
    if (!tokens.length) return fail(0);

    const stack: ('{' | '[')[] = [];
    let state: 'value' | 'key' | 'colon' | 'next' | 'done' = 'value';
    let previous: Token | undefined;
    const inside = () => (stack[stack.length - 1] === '{' ? 'key' : 'value');
    const insert = (kind: 'comma' | 'colon', guess = false) => {
      edits.push({ from: previous!.to, to: previous!.to, insert: kind === 'comma' ? ',' : ':' });
      fix(previous!.to, kind, '', guess);
    };

    for (const token of tokens) {
      const char = token.type === 'punct' ? token.text : '';
      if (state === 'done') return fail(token.from);

      if (char === '}' || char === ']') {
        const open = char === '}' ? '{' : '[';
        // `{"a": }` has nothing to put there.
        if (stack.pop() !== open || state === 'colon' || (open === '{' && state === 'value')) {
          return fail(token.from);
        }
        state = stack.length ? 'next' : 'done';
      } else if (char === ',') {
        if (state === 'next') state = inside();
        else if (previous && ['[', '{', ','].includes(previous.text)) {
          edits.push({ from: token.from, to: token.to, insert: '' });
          fix(token.from, 'extraComma', '', true);
          continue;
        } else return fail(token.from);
      } else if (char === ':') {
        if (state !== 'colon') return fail(token.from);
        state = 'value';
      } else {
        // The start of a key or a value.
        /* Text touching a closing quote, as in `"say "hi" now"`, is a quote
           nobody escaped. A comma there would split one string into two. */
        if (!char && previous?.type === 'string' && token.from === previous.to) {
          return fail(previous.to - 1);
        }
        if (state === 'next') {
          insert('comma', !token.newlineBefore);
          state = inside();
        } else if (state === 'colon') {
          insert('colon');
          state = 'value';
        }

        if (char) {
          if (state !== 'value') return fail(token.from);
          stack.push(char as '{' | '[');
          state = inside();
        } else if (state === 'key') {
          if (token.type === 'string') string(token);
          else {
            edits.push({ from: token.from, to: token.to, insert: JSON.stringify(token.text) });
            fix(token.from, 'key', token.text);
          }
          state = 'colon';
        } else {
          value(token);
          state = stack.length ? 'next' : 'done';
        }
      }
      previous = token;
    }

    if (stack.length) {
      if (state === 'colon' || (inside() === 'key' && state === 'value')) return fail(source.length);
      const closers = stack.reverse().map((open) => (open === '{' ? '}' : ']'));
      const end = source.trimEnd().length;
      edits.push({ from: end, to: end, insert: `\n${closers.join('\n')}` });
      fix(source.length, 'close', closers.join(' '), true);
    }
  } catch (cause) {
    if (cause instanceof Stuck) return fail(cause.at);
    throw cause;
  }

  let output = '';
  let last = 0;
  for (const edit of edits.sort((a, b) => a.from - b.from)) {
    output += source.slice(last, edit.from) + edit.insert;
    last = edit.to;
  }
  output += source.slice(last);

  // The promise: what is offered for Apply parses.
  try {
    JSON.parse(analyse(output).clean);
  } catch {
    return fail(0);
  }
  return { ok: true, output, fixes };
}
