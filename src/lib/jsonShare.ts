/**
 * The two link formats of `/json/share`. Links live for years, so a format never
 * changes: a new one gets a new marker, and these stay readable.
 *
 * What follows `#share=` is a marker and then Base64url without padding. Either
 * way the document is its UTF-8 bytes, compressed with raw DEFLATE.
 *
 *   j1.  plain
 *     4   random, so that no two links are the same
 *     n   the document
 *     4   check
 *
 *   e1.  protected with a passphrase
 *     16  salt
 *     12  IV of the expiry block
 *     24  expiry block: 8 bytes, encrypted. The expiry time in milliseconds
 *         since 1970 as a big-endian integer, or 0 for never
 *     12  IV of the document block
 *     n   document block: the document, encrypted
 *     4   check
 *
 * Encryption is AES-256-GCM, whose 16-byte tag ends each block. The key is
 * PBKDF2-HMAC-SHA-256 over the UTF-8 passphrase (see `normalizePassphrase`) and
 * the salt, with 600,000 iterations. The marker fixes all of that. Nothing read
 * from a link sets how much work opening it takes.
 *
 * The additional data of the expiry block is the marker. That of the document
 * block is the marker, the salt, the first IV and the expiry block, so a document
 * cannot be given another expiry. The expiry block is always there and always the
 * same size, so a locked link does not show whether it expires.
 *
 * The check is the CRC-32 of the marker and all bytes before it, big-endian. It
 * tells a damaged link from a wrong passphrase and is no security measure. It is
 * not a SHA-256 because WebCrypto is missing on a plain http address, where plain
 * links still have to work.
 */

import { deflate, fromBase64Url, inflate, MAX_BYTES, MAX_LINK, toBase64Url } from './share';
import { normalizePassphrase } from './passphrase';

type Bytes = Uint8Array<ArrayBuffer>;

const PLAIN = 'j1.';
const PROTECTED = 'e1.';
const ITERATIONS = 600_000;

const NONCE = 4;
const SALT = 16;
const IV = 12;
const TAG = 16;
const CHECK = 4;
/** Where the document's IV begins: everything before it is the document's additional data. */
const EXPIRY_END = SALT + IV + 8 + TAG;
/** The largest time a `Date` can hold. */
const MAX_TIME = 8.64e15;

export type SharedLink = { kind: 'plain' | 'protected'; body: Bytes };

export type Opened =
  | { kind: 'open'; text: string; expires: number | null }
  | { kind: 'expired'; expires: number }
  | { kind: 'wrong' }
  | { kind: 'damaged' };

/** Browsers offer encryption on https and localhost only. */
export const canEncrypt = () => Boolean(globalThis.crypto?.subtle);

const utf8 = (text: string): Bytes => new TextEncoder().encode(text);
const random = (length: number): Bytes => crypto.getRandomValues(new Uint8Array(length));

function concat(...parts: Uint8Array[]): Bytes {
  const all = new Uint8Array(parts.reduce((size, part) => size + part.length, 0));
  let at = 0;
  for (const part of parts) {
    all.set(part, at);
    at += part.length;
  }
  return all;
}

function crc32(bytes: Uint8Array): number {
  let crc = ~0;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ~crc >>> 0;
}

function check(marker: string, body: Uint8Array): Bytes {
  const bytes = new Uint8Array(CHECK);
  new DataView(bytes.buffer).setUint32(0, crc32(concat(utf8(marker), body)));
  return bytes;
}

const seal = (marker: string, body: Uint8Array) =>
  marker + toBase64Url(concat(body, check(marker, body)));

/** Null when the document cannot fit in a link, or could not be opened from one. */
async function pack(text: string): Promise<Bytes | null> {
  const bytes = utf8(text);
  if (bytes.length > MAX_BYTES) return null;
  const packed = await deflate(bytes);
  // Base64 takes four characters for three bytes.
  return packed.length > MAX_LINK * 0.75 ? null : packed;
}

/** Throws if the bytes are not a document. */
async function unpack(packed: Uint8Array): Promise<string> {
  // `ignoreBOM` keeps a leading byte order mark, which is part of the document.
  const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
  return decoder.decode(await inflate(packed));
}

async function deriveKey(passphrase: string, salt: Bytes): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey(
    'raw',
    utf8(normalizePassphrase(passphrase)),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

const gcm = (iv: Bytes, additionalData: Bytes) => ({ name: 'AES-GCM', iv, additionalData });

/** The code of a plain link, or null for a document too large for one. */
export async function encodePlain(text: string): Promise<string | null> {
  const packed = await pack(text);
  return packed && seal(PLAIN, concat(random(NONCE), packed));
}

/** The code of a protected link, or null for a document too large for one. */
export async function encodeProtected(
  text: string,
  passphrase: string,
  expires: number | null,
): Promise<string | null> {
  const packed = await pack(text);
  if (!packed) return null;

  const salt = random(SALT);
  const key = await deriveKey(passphrase, salt);

  const time = new Uint8Array(8);
  new DataView(time.buffer).setBigUint64(0, BigInt(expires ?? 0));
  const timeIv = random(IV);
  const timeBlock = await crypto.subtle.encrypt(gcm(timeIv, utf8(PROTECTED)), key, time);
  const head = concat(salt, timeIv, new Uint8Array(timeBlock));

  const iv = random(IV);
  const bound = concat(utf8(PROTECTED), head);
  const block = await crypto.subtle.encrypt(gcm(iv, bound), key, packed);
  return seal(PROTECTED, concat(head, iv, new Uint8Array(block)));
}

/** Null for a link that is damaged, cut off or not one of ours. Needs no passphrase. */
export function readLink(code: string): SharedLink | null {
  const marker = code.slice(0, PLAIN.length);
  if (marker !== PLAIN && marker !== PROTECTED) return null;
  const encoded = code.slice(marker.length);

  let bytes: Bytes;
  try {
    bytes = fromBase64Url(encoded);
  } catch {
    return null;
  }
  // The last character can hold bits that belong to no byte. Changing those
  // leaves the bytes alone, so the check cannot see it.
  if (toBase64Url(bytes) !== encoded) return null;

  const body = bytes.slice(0, -CHECK);
  if (check(marker, body).some((byte, at) => byte !== bytes[body.length + at])) return null;

  const kind = marker === PLAIN ? 'plain' : 'protected';
  const shortest = kind === 'plain' ? NONCE : EXPIRY_END + IV + TAG;
  return body.length > shortest ? { kind, body } : null;
}

/** Null if the link does not hold a document after all. */
export async function openPlain(link: SharedLink): Promise<string | null> {
  try {
    return await unpack(link.body.subarray(NONCE));
  } catch {
    return null;
  }
}

/**
 * The expiry is decrypted and compared first. The document of an expired link is
 * never decrypted.
 */
export async function openProtected({ body }: SharedLink, passphrase: string): Promise<Opened> {
  const salt = body.slice(0, SALT);
  const key = await deriveKey(passphrase, salt);

  let time: ArrayBuffer;
  try {
    time = await crypto.subtle.decrypt(
      gcm(body.slice(SALT, SALT + IV), utf8(PROTECTED)),
      key,
      body.slice(SALT + IV, EXPIRY_END),
    );
  } catch {
    return { kind: 'wrong' };
  }

  const expires = Number(new DataView(time).getBigUint64(0)) || null;
  if (expires !== null) {
    if (expires > MAX_TIME) return { kind: 'damaged' };
    if (Date.now() >= expires) return { kind: 'expired', expires };
  }

  try {
    const packed = await crypto.subtle.decrypt(
      gcm(body.slice(EXPIRY_END, EXPIRY_END + IV), concat(utf8(PROTECTED), body.subarray(0, EXPIRY_END))),
      key,
      body.slice(EXPIRY_END + IV),
    );
    return { kind: 'open', text: await unpack(new Uint8Array(packed)), expires };
  } catch {
    return { kind: 'damaged' };
  }
}
