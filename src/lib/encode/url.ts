/**
 * Percent-encoding, with the browser's own four functions.
 *
 * They define the result. What they do not do is say where an input went wrong,
 * so that is worked out here, after one of them has thrown.
 */

import {
  countMatches,
  describeCharacter,
  loneSurrogate,
  positionAt,
  type Position,
  type SharedFault,
} from './types';

export interface UrlOptions {
  direction: 'encode' | 'decode';
  /** `component` escapes everything; `full` leaves what gives a URL its structure. */
  scope: 'component' | 'full';
  /** Form encoding: a space is `+`. Applies to `component` only. */
  plus: boolean;
}

export type UrlFault =
  | SharedFault
  /** A `%` without two hexadecimal digits behind it. */
  | ({ fault: 'percent'; found: string } & Position)
  /** Escapes that are not UTF-8. */
  | ({ fault: 'utf8'; found: string } & Position)
  /** Half of a surrogate pair, which UTF-8 cannot express. */
  | ({ fault: 'surrogate'; found: string } & Position);

export type UrlResult =
  | {
      ok: true;
      text: string;
      /** Escapes the input already had. Encoding them again doubles them. */
      escaped: number;
    }
  | ({ ok: false } & UrlFault);

export function encodeUrl(text: string, { scope, plus }: UrlOptions): UrlResult {
  const broken = loneSurrogate(text);
  if (broken !== -1) {
    const found = describeCharacter(text, broken);
    return { ok: false, fault: 'surrogate', found, ...positionAt(text, broken) };
  }
  const escaped = countMatches(text, /%[0-9a-f]{2}/gi);
  if (scope === 'full') return { ok: true, text: encodeURI(text), escaped };
  const encoded = encodeURIComponent(text);
  return { ok: true, text: plus ? encoded.replaceAll('%20', '+') : encoded, escaped };
}

export function decodeUrl(text: string, { scope, plus }: UrlOptions): UrlResult {
  try {
    const decoded =
      scope === 'full'
        ? decodeURI(text)
        : decodeURIComponent(plus ? text.replaceAll('+', ' ') : text);
    return { ok: true, text: decoded, escaped: 0 };
  } catch (cause) {
    const at = cause instanceof URIError ? findFault(text) : null;
    if (!at) return { ok: false, fault: 'failed' };
    return { ok: false, fault: at.fault, found: at.found, ...positionAt(text, at.offset) };
  }
}

/** The first escape that cannot be read: the one the built-in functions threw at. */
function findFault(text: string): { fault: 'percent' | 'utf8'; found: string; offset: number } | null {
  const byteAt = (offset: number) => {
    const digits = text.slice(offset + 1, offset + 3);
    return text[offset] === '%' && /^[0-9a-f]{2}$/i.test(digits) ? parseInt(digits, 16) : -1;
  };
  const strict = new TextDecoder('utf-8', { fatal: true });

  let offset = text.indexOf('%');
  while (offset !== -1) {
    const first = byteAt(offset);
    if (first === -1) {
      // Not across a line break: the message quotes this.
      const found = /^%[^\s\p{C}]{0,2}/u.exec(text.slice(offset, offset + 6))![0];
      return { fault: 'percent', found, offset };
    }
    const length = first < 0x80 ? 1 : first < 0xe0 ? 2 : first < 0xf0 ? 3 : 4;
    const bytes = [first];
    while (bytes.length < length) {
      const next = byteAt(offset + bytes.length * 3);
      if (next === -1) break;
      bytes.push(next);
    }
    try {
      strict.decode(Uint8Array.from(bytes));
    } catch {
      return { fault: 'utf8', found: text.slice(offset, offset + 3), offset };
    }
    offset = text.indexOf('%', offset + bytes.length * 3);
  }
  return null;
}

/* ----------------------------------------------------------- breakdown --- */

export interface Part {
  text: string;
  /** False when it could not be decoded, and `text` is as it was written. */
  decoded: boolean;
}

export interface Parameter {
  name: Part;
  /** Null for a name with no `=` behind it. */
  value: Part | null;
}

export interface UrlBreakdown {
  /** Scheme and host, as written. */
  address: string;
  path: Part;
  parameters: Parameter[];
  /** How many there are, when only the first are listed. */
  total: number;
  fragment: Part | null;
}

const MAX_PARAMETERS = 500;

function part(raw: string, plus: boolean): Part {
  try {
    return { text: decodeURIComponent(plus ? raw.replaceAll('+', ' ') : raw), decoded: true };
  } catch {
    return { text: raw, decoded: false };
  }
}

/**
 * A URL taken apart for reading, or null if the text is not one.
 *
 * Split by hand and not with `URL`, which rewrites what it reads: it lowercases
 * the host, turns it into punycode and repairs a broken `%` without a word.
 */
export function breakDown(text: string): UrlBreakdown | null {
  const url = text.trim();
  if (/[\r\n]/.test(url)) return null;
  const match = /^([a-z][a-z0-9+.-]*:\/\/[^/?#\\\s]+)(\/[^?#]*)?(?:\?([^#]*))?(?:#(.*))?$/i.exec(url);
  if (!match) return null;

  const [, address, path = '', query = '', fragment] = match;
  const pairs = query.split('&').filter(Boolean);
  return {
    address: address!,
    path: part(path, false),
    parameters: pairs.slice(0, MAX_PARAMETERS).map((pair) => {
      const equals = pair.indexOf('=');
      return equals === -1
        ? { name: part(pair, true), value: null }
        : { name: part(pair.slice(0, equals), true), value: part(pair.slice(equals + 1), true) };
    }),
    total: pairs.length,
    fragment: fragment === undefined ? null : part(fragment, false),
  };
}
