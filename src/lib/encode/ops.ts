/**
 * The operation protocol between the encoding tools and their worker: the same
 * arrangement as `json/ops.ts`. A file arrives as a `Blob` and is read here, so
 * its bytes never pass through the main thread.
 */

import {
  decodeBase64,
  encodeBase64,
  readText,
  recognise,
  type Base64Fault,
  type Base64Options,
  type DecodeNotes,
} from './base64';
import { breakDown, decodeUrl, encodeUrl, type UrlBreakdown, type UrlFault, type UrlOptions } from './url';
import { countMatches, MAX_BYTES } from './types';

export type Request =
  | { op: 'base64'; source: string | Blob; options: Base64Options }
  | { op: 'url'; source: string | Blob; options: UrlOptions };

export type Base64Result =
  | {
      ok: true;
      /** Null when the decoded bytes are not UTF-8 text. */
      text: string | null;
      /** The decoded bytes. Empty when encoding, where `text` is the result. */
      bytes: Uint8Array<ArrayBuffer>;
      inputSize: number;
      size: number;
      notes: DecodeNotes & {
        /** Broken characters that UTF-8 could only replace. */
        replaced?: number;
        /** Null bytes in what is otherwise text. */
        nulls?: number;
      };
      /** File extension that the decoded bytes call for. */
      extension: string | null;
    }
  | ({ ok: false } & Base64Fault);

export type UrlConversion =
  | { ok: true; text: string; escaped: number; inputSize: number; size: number }
  | ({ ok: false } & UrlFault);

export type Response =
  | { op: 'base64'; result: Base64Result }
  | { op: 'url'; result: UrlConversion; breakdown: UrlBreakdown | null };

export type ResponseFor<O extends Request['op']> = Extract<Response, { op: O }>;

const sizeOf = (text: string) => new TextEncoder().encode(text).length;

export async function runOperation(request: Request): Promise<Response> {
  const { source } = request;
  const given = typeof source === 'string' ? source.length : source.size;
  if (given > MAX_BYTES) {
    const result = { ok: false, fault: 'too-large' } as const;
    return request.op === 'url'
      ? { op: 'url', result, breakdown: null }
      : { op: 'base64', result };
  }
  return request.op === 'base64'
    ? { op: 'base64', result: await base64(source, request.options) }
    : url(typeof source === 'string' ? source : await source.text(), request.options);
}

async function base64(source: string | Blob, options: Base64Options): Promise<Base64Result> {
  if (options.direction === 'encode') {
    const isFile = typeof source !== 'string';
    const bytes = isFile
      ? new Uint8Array(await source.arrayBuffer())
      : new TextEncoder().encode(source);
    const asUri = isFile && options.dataUri;
    // The data: scheme takes the standard alphabet on one line, whatever is set.
    const encoded = encodeBase64(
      bytes,
      asUri ? { urlSafe: false, padding: true, wrap: false } : options,
    );
    const type = isFile ? (/^[\w.+-]+\/[\w.+-]+/.exec(source.type)?.[0] ?? '') : '';
    const text = asUri
      ? `data:${type || 'application/octet-stream'};base64,${encoded}`
      : encoded;
    const replaced = isFile ? 0 : countMatches(source, /\p{Surrogate}/gu);
    return {
      ok: true,
      text,
      bytes: new Uint8Array(),
      inputSize: bytes.length,
      size: text.length,
      notes: replaced ? { replaced } : {},
      extension: null,
    };
  }

  const text = typeof source === 'string' ? source : await source.text();
  const decoded = decodeBase64(text);
  if (!decoded.ok) return decoded;
  const { bytes, notes } = decoded;
  const read = readText(bytes);
  const nulls = read === null ? 0 : countMatches(read, /\0/g);
  return {
    ok: true,
    text: read,
    bytes,
    inputSize: typeof source === 'string' ? sizeOf(source) : source.size,
    size: bytes.length,
    notes: nulls ? { ...notes, nulls } : notes,
    extension: recognise(bytes),
  };
}

function url(text: string, options: UrlOptions): Response {
  const result = options.direction === 'encode' ? encodeUrl(text, options) : decodeUrl(text, options);
  /* A link copied out of another link's query string is not a URL until it has
     been decoded once, and that is when somebody wants to read it. */
  const breakdown =
    breakDown(text) ??
    (result.ok && options.direction === 'decode' ? breakDown(result.text) : null);
  return {
    op: 'url',
    result: result.ok ? { ...result, inputSize: sizeOf(text), size: sizeOf(result.text) } : result,
    breakdown,
  };
}
