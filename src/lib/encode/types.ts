/**
 * What the two encoding tools and their worker share. No code from the converters
 * is reachable from here, so a component can import it freely.
 */

export type Direction = 'encode' | 'decode';

/** Bytes the converters accept. Beyond this a result may not fit in a string. */
export const MAX_BYTES = 100 * 1024 * 1024;

/** A place in the input, 1-based, as the editor numbers it. */
export interface Position {
  line: number;
  column: number;
}

/** Reasons that have nothing to do with what the input says. */
export type SharedFault =
  | { fault: 'too-large' }
  /** The file is gone or unreadable, or there was not enough memory. */
  | { fault: 'failed' };

/** Line and column of an offset. Every line ending counts as one, as in the editor. */
export function positionAt(text: string, offset: number): Position {
  let line = 1;
  let start = 0;
  for (let index = 0; index < offset; index++) {
    const code = text.charCodeAt(index);
    if (code === 10 || (code === 13 && text.charCodeAt(index + 1) !== 10)) {
      line++;
      start = index + 1;
    }
  }
  return { line, column: offset - start + 1 };
}

/** A character as an error message can show it: by code when it would be invisible. */
export function describeCharacter(text: string, offset: number): string {
  const code = text.codePointAt(offset) ?? 0;
  const character = String.fromCodePoint(code);
  return /[\p{L}\p{N}\p{P}\p{S}]/u.test(character)
    ? `“${character}”`
    : `U+${code.toString(16).toUpperCase().padStart(4, '0')}`;
}

/** Matches of a global pattern, without an array of them: there can be millions. */
export function countMatches(text: string, pattern: RegExp): number {
  let count = 0;
  for (const _ of text.matchAll(pattern)) count++;
  return count;
}

/** Offset of the first half of a broken surrogate pair, or -1. */
export function loneSurrogate(text: string): number {
  return text.search(/\p{Surrogate}/u);
}
