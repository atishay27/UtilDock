/**
 * Base64 in both directions, on bytes.
 *
 * Not `btoa` and `atob`: those work on Latin-1 strings, so they fail on ordinary
 * text, and `atob` says only that something is wrong, never where. Text goes
 * through UTF-8 on the way in, and comes back as text only if it is valid UTF-8.
 */

import { describeCharacter, positionAt, type Position, type SharedFault } from './types';

export interface Base64Options {
  direction: 'encode' | 'decode';
  /** `-` and `_` in place of `+` and `/`. */
  urlSafe: boolean;
  /** Keep the `=` at the end. */
  padding: boolean;
  /** Break lines after 76 characters. */
  wrap: boolean;
  /** Put a `data:` prefix in front. Files only: text has no type of its own. */
  dataUri: boolean;
}

const STANDARD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const URL_SAFE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const LINE = 76;
const EQUALS = 61;
const NEWLINE = 10;

const codes = (alphabet: string) => Uint8Array.from(alphabet, (c) => c.charCodeAt(0));

export function encodeBase64(
  bytes: Uint8Array,
  { urlSafe, padding, wrap }: Pick<Base64Options, 'urlSafe' | 'padding' | 'wrap'>,
): string {
  const alphabet = codes(urlSafe ? URL_SAFE : STANDARD);
  const rest = bytes.length % 3;
  const length = padding
    ? Math.ceil(bytes.length / 3) * 4
    : Math.floor(bytes.length / 3) * 4 + (rest ? rest + 1 : 0);
  const breaks = wrap && length > 0 ? Math.ceil(length / LINE) - 1 : 0;
  const out = new Uint8Array(length + breaks);

  let at = 0;
  let column = 0;
  // 76 is a multiple of four, so a line can only end between groups.
  const newline = () => {
    if (wrap && column === LINE) {
      out[at++] = NEWLINE;
      column = 0;
    }
    column += 4;
  };

  const whole = bytes.length - rest;
  for (let index = 0; index < whole; index += 3) {
    newline();
    const group = (bytes[index]! << 16) | (bytes[index + 1]! << 8) | bytes[index + 2]!;
    out[at++] = alphabet[group >> 18]!;
    out[at++] = alphabet[(group >> 12) & 63]!;
    out[at++] = alphabet[(group >> 6) & 63]!;
    out[at++] = alphabet[group & 63]!;
  }
  if (rest) {
    newline();
    const group = (bytes[whole]! << 16) | ((rest === 2 ? bytes[whole + 1]! : 0) << 8);
    out[at++] = alphabet[group >> 18]!;
    out[at++] = alphabet[(group >> 12) & 63]!;
    if (rest === 2) out[at++] = alphabet[(group >> 6) & 63]!;
    if (padding) out.fill(EQUALS, at);
  }
  return new TextDecoder().decode(out);
}

/** What was accepted without being asked for, so the visitor can be told. */
export interface DecodeNotes {
  /** The media type of a `data:` URI. */
  dataUri?: string;
  /** The label of a PEM block, such as CERTIFICATE. */
  pem?: string;
  /** A `Basic` prefix from an Authorization header. */
  basic?: boolean;
  /** Both alphabets in one input. */
  mixed?: boolean;
  /** Bits after the last whole byte that should have been zero. */
  strayBits?: boolean;
}

export type Base64Fault =
  | SharedFault
  | ({ fault: 'character'; character: string } & Position)
  | ({ fault: 'after-padding' } & Position)
  | ({ fault: 'length' } & Position)
  /** A `data:` URI that is percent-encoded instead. */
  | { fault: 'not-base64-uri' };

export type DecodeResult =
  | { ok: true; bytes: Uint8Array<ArrayBuffer>; notes: DecodeNotes }
  | ({ ok: false } & Base64Fault);

const INVALID = 255;
const SPACE = 254;
const PAD = 253;

const VALUES = (() => {
  const table = new Uint8Array(256).fill(INVALID);
  for (const code of [9, 10, 11, 12, 13, 32, 160]) table[code] = SPACE;
  codes(STANDARD).forEach((code, value) => (table[code] = value));
  codes(URL_SAFE).forEach((code, value) => (table[code] = value));
  table[EQUALS] = PAD;
  return table;
})();

/**
 * The part of the text that is Base64.
 *
 * Every wrapper removed here is made of letters and dashes that are legal
 * Base64, so leaving one in would not fail: it would decode to garbage.
 */
function findBody(text: string): { from: number; to: number; notes: DecodeNotes } | null {
  const whole = { from: 0, to: text.length };

  const uri = /^\s*data:([^,]*),/i.exec(text);
  if (uri) {
    const [prefix, meta] = [uri[0], uri[1]!];
    if (!/;\s*base64\s*$/i.test(meta)) return null;
    const type = meta.split(';')[0]!.trim().toLowerCase();
    return { ...whole, from: prefix.length, notes: { dataUri: type || 'text/plain' } };
  }

  const pem = /-----BEGIN ([A-Z0-9 ]+)-----/.exec(text);
  if (pem && !text.slice(0, pem.index).trim()) {
    const from = pem.index + pem[0].length;
    const end = text.indexOf('-----END', from);
    return { from, to: end === -1 ? text.length : end, notes: { pem: pem[1] } };
  }

  const basic = /^\s*(?:authorization:[ \t]*)?basic[ \t]+/i.exec(text);
  if (basic) return { ...whole, from: basic[0].length, notes: { basic: true } };

  return { ...whole, notes: {} };
}

export function decodeBase64(text: string): DecodeResult {
  const body = findBody(text);
  if (!body) return { ok: false, fault: 'not-base64-uri' };
  const { from, to, notes } = body;

  const out = new Uint8Array(Math.ceil(((to - from) * 3) / 4));
  let at = 0;
  let group = 0;
  let count = 0;
  let last = from;
  let padded = false;
  let standard = false;
  let urlSafe = false;

  for (let index = from; index < to; index++) {
    const code = text.charCodeAt(index);
    const value = code < 256 ? VALUES[code]! : code === 0xfeff ? SPACE : INVALID;
    if (value === SPACE) continue;
    // Padding means nothing until there is something to pad.
    if (value === INVALID || (value === PAD && count === 0)) {
      return {
        ok: false,
        fault: 'character',
        character: describeCharacter(text, index),
        ...positionAt(text, index),
      };
    }
    if (value === PAD) {
      padded = true;
      continue;
    }
    if (padded) return { ok: false, fault: 'after-padding', ...positionAt(text, index) };

    if (code === 43 || code === 47) standard = true;
    else if (code === 45 || code === 95) urlSafe = true;

    last = index;
    group = (group << 6) | value;
    count++;
    if (count % 4 === 0) {
      out[at++] = group >> 16;
      out[at++] = group >> 8;
      out[at++] = group;
      group = 0;
    }
  }

  const rest = count % 4;
  if (rest === 1) return { ok: false, fault: 'length', ...positionAt(text, last) };
  if (rest === 2) {
    out[at++] = group >> 4;
    if (group & 15) notes.strayBits = true;
  } else if (rest === 3) {
    out[at++] = group >> 10;
    out[at++] = group >> 2;
    if (group & 3) notes.strayBits = true;
  }
  if (standard && urlSafe) notes.mixed = true;
  return { ok: true, bytes: out.slice(0, at), notes };
}

/** Text if the bytes are valid UTF-8, and null if they are anything else. */
export function readText(bytes: Uint8Array): string | null {
  try {
    // ignoreBOM keeps the mark, so encoding the text again gives the same bytes.
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    return null;
  }
}

/** Formats recognised by their first bytes: enough to name a download usefully. */
const SIGNATURES: [extension: string, bytes: number[], offset?: number][] = [
  ['png', [0x89, 0x50, 0x4e, 0x47]],
  ['jpg', [0xff, 0xd8, 0xff]],
  ['gif', [0x47, 0x49, 0x46, 0x38]],
  ['webp', [0x57, 0x45, 0x42, 0x50], 8],
  ['pdf', [0x25, 0x50, 0x44, 0x46, 0x2d]],
  ['zip', [0x50, 0x4b, 0x03, 0x04]],
  ['gz', [0x1f, 0x8b, 0x08]],
  ['woff2', [0x77, 0x4f, 0x46, 0x32]],
  ['woff', [0x77, 0x4f, 0x46, 0x46]],
];

export function recognise(bytes: Uint8Array): string | null {
  const found = SIGNATURES.find(([, signature, offset = 0]) =>
    signature.every((byte, index) => bytes[offset + index] === byte),
  );
  return found?.[0] ?? null;
}
