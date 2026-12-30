import jsonMap from 'json-source-map';

import { analyse } from './comments';
import { offsetToPosition, positionToOffset, type Extras, type JsonError } from './types';

/**
 * JSON parsing with error locations good enough to point at in an editor.
 *
 * `JSON.parse` is the fast path, but V8's newer SyntaxError messages
 * ("Unexpected token 'x', ..."snippet"... is not valid JSON") dropped the
 * character offset entirely, so a failure is re-run through json-source-map's
 * hand-written parser, which still reports a precise position.
 */

export type ParseResult<T = unknown> =
  | { ok: true; value: T; extras: Extras; clean: string }
  | { ok: false; error: JsonError };

function extractOffset(message: string, text: string): number | null {
  const atPosition = message.match(/at position (\d+)/i);
  if (atPosition) return Number(atPosition[1]);

  const lineColumn = message.match(/line (\d+) column (\d+)/i);
  if (lineColumn) return positionToOffset(text, Number(lineColumn[1]), Number(lineColumn[2]));

  // Both engines phrase a truncated document this way, which means "at the end".
  if (/unexpected end of (json )?input|end of (the )?data/i.test(message)) return text.length;

  return null;
}

/** Strip engine-specific prefixes and positional suffixes from a parser message. */
function cleanMessage(message: string): string {
  return message
    .replace(/^JSON\.parse:\s*/i, '')
    .replace(/^JSON Parse error:\s*/i, '')
    .replace(/\s*in JSON at position \d+(\s*\(line \d+ column \d+\))?/i, '')
    .replace(/,\s*"[\s\S]*?"\s*is not valid JSON\.?$/i, '')
    .replace(/\s*is not valid JSON\.?$/i, '')
    .replace(/\s*at line \d+ column \d+.*$/i, '')
    .trim();
}

/**
 * json-source-map still emits the classic "… at position N" message, so it is
 * the authority on *where* a document broke.
 */
function locateWithFallbackParser(text: string): JsonError | null {
  try {
    jsonMap.parse(text);
    return null; // Parsed fine here — nothing useful to add.
  } catch (cause) {
    const raw = cause instanceof Error ? cause.message : String(cause);
    const offset = extractOffset(raw, text);
    if (offset === null) return null;
    const { line, column } = offsetToPosition(text, offset);
    return { message: cleanMessage(raw) || 'Invalid JSON', offset, line, column };
  }
}

/**
 * Deeper than any real document, and what every tool here can still work on.
 * Indenting costs the square of the depth: at this one, 32 MB of spaces.
 */
export const MAX_DEPTH = 4_000;

/** Where the nesting passes `MAX_DEPTH`, or -1. */
function tooDeepAt(text: string): number {
  let depth = 0;
  for (let at = 0; at < text.length; at++) {
    const code = text.charCodeAt(at);
    if (code === 34 /* " */) {
      for (at++; at < text.length && text.charCodeAt(at) !== 34; at++) {
        if (text.charCodeAt(at) === 92) at++;
      }
    } else if (code === 91 || code === 123) {
      if (++depth > MAX_DEPTH) return at;
    } else if (code === 93 || code === 125) depth--;
  }
  return -1;
}

export const tooDeep = (text = '', offset = 0): JsonError => ({
  message: 'Too large or too deeply nested',
  fault: 'too-deep',
  offset,
  ...offsetToPosition(text, offset),
});

/** Accepts comments and trailing commas, and says how many it found. */
export function parseJson<T = unknown>(source: string): ParseResult<T> {
  const { clean: text, comments, trailingCommas } = analyse(source);
  const deep = tooDeepAt(text);
  if (deep >= 0) return { ok: false, error: tooDeep(text, deep) };
  const extras = { comments: comments.length, trailingCommas: trailingCommas.length };
  try {
    return { ok: true, value: JSON.parse(text) as T, extras, clean: text };
  } catch (cause) {
    const raw = cause instanceof Error ? cause.message : String(cause);
    const message = cleanMessage(raw) || 'Invalid JSON';
    const offset = extractOffset(raw, text);

    if (offset !== null) {
      const { line, column } = offsetToPosition(text, offset);
      return { ok: false, error: { message, offset, line, column } };
    }

    const located = locateWithFallbackParser(text);
    if (located) return { ok: false, error: located };

    return { ok: false, error: { message, offset: null, line: 1, column: 1 } };
  }
}
