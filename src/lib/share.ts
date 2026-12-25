/**
 * Share links: the document travels inside the URL fragment.
 *
 * Browsers never send the fragment to a server, so nothing is uploaded or
 * stored. It is compressed, not encrypted — whoever holds the link holds the
 * document. `/json/share` has link formats of its own, one of them encrypted:
 * see `jsonShare.ts`.
 *
 * The inline script in `BaseLayout.astro` takes the fragment out of the address
 * and leaves it on `window.utildockShare`.
 */

export interface SharedDocument {
  /** The document, or the first of the comparator's two. */
  a: string;
  /** The second document, the validator's schema, or a converter's settings as JSON. */
  b?: string;
}

export const SHARE_PREFIX = '#share=';
/** Past this, chat and mail apps start cutting links short. */
export const LONG_LINK = 8_000;
export const MAX_LINK = 200_000;
/** A small link can inflate enormously; stop well before the tab suffers. */
export const MAX_BYTES = 5_000_000;

async function pipe(
  bytes: Uint8Array,
  transform: GenericTransformStream,
  limit = Infinity,
): Promise<Uint8Array<ArrayBuffer>> {
  const reader = new Blob([bytes as BlobPart]).stream().pipeThrough(transform).getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) throw new Error('too large');
    chunks.push(value);
  }
  return new Uint8Array(await new Blob(chunks as BlobPart[]).arrayBuffer());
}

export const deflate = (bytes: Uint8Array) => pipe(bytes, new CompressionStream('deflate-raw'));

/** Throws if the bytes are damaged, or hold more than `MAX_BYTES`. */
export const inflate = (bytes: Uint8Array) =>
  pipe(bytes, new DecompressionStream('deflate-raw'), MAX_BYTES);

export function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Throws if the text is not Base64. */
export function fromBase64Url(code: string): Uint8Array<ArrayBuffer> {
  const binary = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

/** Null for a document that `decodeShare` would refuse as too large. */
export async function encodeShare(document: SharedDocument): Promise<string | null> {
  const json = new TextEncoder().encode(JSON.stringify(document));
  if (json.length > MAX_BYTES) return null;
  return toBase64Url(await deflate(json));
}

/** Null for a link that is damaged, truncated or not one of ours. */
export async function decodeShare(code: string): Promise<SharedDocument | null> {
  try {
    const json = await inflate(fromBase64Url(code));
    const value = JSON.parse(new TextDecoder().decode(json)) as Partial<SharedDocument>;
    if (typeof value?.a !== 'string') return null;
    return { a: value.a, b: typeof value.b === 'string' ? value.b : undefined };
  } catch {
    return null;
  }
}
