/**
 * The operation protocol shared between the UI and the JSON worker.
 *
 * All heavy work (parse, format, schema validation, diff) runs in the worker,
 * which keeps the schema validator, the diff engine and json-source-map out of
 * the main-thread bundle entirely and stops multi-megabyte documents from
 * freezing the page.
 */

import { parseJson, tooDeep } from './parse';
import { analyse, toStrictJson } from './comments';
import { countRepeats, readDocument, statsOf, type JsonDocument } from './document';
import { repairJson, type RepairResult } from './repair';
import { toLineFeeds, type Extras, type JsonError, type JsonStats } from './types';
import { writeDocument, type IndentStyle, type WriteOptions } from './format';
import { convertCsv, type CsvOptions, type CsvResult } from './csv';
import { toTypeScript, type TypeScriptOptions, type TypeScriptResult } from './typescript';
import { diffJson, type DiffResult } from './diff';
import { validate, type ValidationResult } from './validate';

/** What the comparator's Tidy takes out of a document. All zero on the other pages. */
export interface Removed extends Extras {
  nulls: number;
}

export interface TidyOptions extends Pick<WriteOptions, 'sortKeys' | 'removeNulls'> {
  indent: IndentStyle;
  /** Take out comments and trailing commas. Otherwise only the layout changes. */
  strict?: boolean;
}

export type Request =
  | { op: 'parse'; text: string }
  | { op: 'format'; text: string; indent: IndentStyle; sortKeys: boolean; removeNulls?: boolean }
  | { op: 'minify'; text: string; sortKeys: boolean; removeNulls?: boolean }
  | { op: 'tidy'; text: string; options: TidyOptions }
  | { op: 'validate'; text: string; schema?: string }
  | { op: 'strict'; text: string }
  /* `strict` also removes the comments and trailing commas a repair leaves in
     place. `extras` counts them either way. */
  | { op: 'repair'; text: string; strict?: boolean }
  /* One op for both directions, so a reply for the old one is dropped. */
  | { op: 'csv'; text: string; options: CsvOptions }
  | { op: 'typescript'; text: string; options: TypeScriptOptions }
  /* Either side may be empty. Then there is no comparison, only what is
     reported about the other side by itself. */
  | { op: 'diff'; left: string; right: string };

export type Response =
  /* Without its text, which the page already has. */
  | { op: 'parse'; ok: true; doc: Omit<JsonDocument, 'text'>; stats: JsonStats; extras: Extras; repeats: number }
  | { op: 'parse'; ok: false; error: JsonError }
  /* `format` and `minify` are spelled out separately rather than shared as one
     `op: 'format' | 'minify'` member. `ResponseFor` extracts by op, and a
     member whose own op is a union only matches a request asking for that same
     union — so a caller running a lone `format` would narrow the reply to
     `never`. Two members, one op each, and every caller narrows correctly. */
  | { op: 'format'; ok: true; output: string; stats: JsonStats; nullsRemoved: number; extras: Extras; repeats: number }
  | { op: 'format'; ok: false; error: JsonError }
  | { op: 'minify'; ok: true; output: string; stats: JsonStats; nullsRemoved: number; extras: Extras; repeats: number }
  | { op: 'minify'; ok: false; error: JsonError }
  | { op: 'tidy'; ok: true; output: string; removed: Removed }
  | { op: 'tidy'; ok: false; error: JsonError }
  | { op: 'validate'; ok: true; result: ValidationResult }
  | { op: 'strict'; ok: true; output: string }
  /* `tidied` is the same output re-indented, or null if it already was. */
  | { op: 'repair'; ok: true; result: RepairResult; extras: Extras; tidied: string | null }
  | { op: 'csv'; ok: true; result: CsvResult }
  | { op: 'typescript'; ok: true; result: TypeScriptResult }
  | { op: 'diff'; ok: true; result: DiffResult | null; repeats: { left: number; right: number } }
  | { op: 'diff'; ok: false; side: 'left' | 'right'; error: JsonError };

const NO_EXTRAS: Extras = { comments: 0, trailingCommas: 0 };

function run(request: Request): Response {
  switch (request.op) {
    case 'parse': {
      const parsed = parseJson(request.text);
      if (!parsed.ok) return { op: 'parse', ok: false, error: parsed.error };
      const { doc } = readDocument(request.text);
      const trim = <T extends Uint8Array | Uint32Array | Int32Array>(array: T) =>
        array.slice(0, doc.length) as T;
      return {
        op: 'parse',
        ok: true,
        doc: {
          length: doc.length,
          kind: trim(doc.kind),
          from: trim(doc.from),
          to: trim(doc.to),
          keyFrom: trim(doc.keyFrom),
          keyTo: trim(doc.keyTo),
          parent: trim(doc.parent),
          index: trim(doc.index),
          size: trim(doc.size),
          end: trim(doc.end),
        },
        stats: statsOf(doc),
        extras: parsed.extras,
        repeats: countRepeats(doc),
      };
    }

    case 'format':
    case 'minify': {
      const { op, text, sortKeys, removeNulls } = request;
      const parsed = parseJson(text);
      if (!parsed.ok) return { op, ok: false, error: parsed.error };
      const { output, doc, dropped } = writeDocument(text, {
        indent: op === 'format' ? request.indent : null,
        sortKeys,
        removeNulls,
        keep: op === 'format' ? 'comments' : 'strict',
      });
      return {
        op,
        ok: true,
        output,
        extras: parsed.extras,
        /* Without the dropped nulls, so the counts in the footer describe the
           document you are looking at rather than the one you pasted. */
        stats: statsOf(doc, dropped),
        nullsRemoved: dropped.size,
        repeats: countRepeats(doc),
      };
    }

    case 'tidy': {
      const { indent, sortKeys, removeNulls, strict } = request.options;
      const parsed = parseJson(request.text);
      if (!parsed.ok) return { op: 'tidy', ok: false, error: parsed.error };
      const { output, dropped } = writeDocument(request.text, {
        indent,
        sortKeys,
        removeNulls,
        keep: strict ? 'strict' : 'all',
      });
      return {
        op: 'tidy',
        ok: true,
        output,
        removed: { ...(strict ? parsed.extras : NO_EXTRAS), nulls: dropped.size },
      };
    }

    case 'strict':
      return { op: 'strict', ok: true, output: toStrictJson(request.text) };

    case 'repair': {
      let result = repairJson(request.text);
      const extras: Extras = { ...NO_EXTRAS };
      let tidied: string | null = null;
      if (result.ok) {
        const found = analyse(result.output);
        extras.comments = found.comments.length;
        extras.trailingCommas = found.trailingCommas.length;
        if (request.strict && (extras.comments || extras.trailingCommas)) {
          result.output = toStrictJson(result.output);
        }
        // It parses, so the only thing that can be wrong now is its depth.
        const parsed = parseJson(result.output);
        if (!parsed.ok) {
          result = { ok: false, line: parsed.error.line, column: parsed.error.column, tooDeep: true };
        } else {
          tidied = writeDocument(result.output, { indent: '2', keep: 'all' }).output;
          if (tidied === toLineFeeds(result.output)) tidied = null;
        }
      }
      return { op: 'repair', ok: true, result, extras, tidied };
    }

    case 'csv':
      return { op: 'csv', ok: true, result: convertCsv(request.text, request.options) };

    case 'typescript':
      return { op: 'typescript', ok: true, result: toTypeScript(request.text, request.options) };

    case 'validate':
      return { op: 'validate', ok: true, result: validate(request.text, request.schema) };

    case 'diff': {
      const docs: Partial<Record<'left' | 'right', JsonDocument>> = {};
      const both = Boolean(request.left.trim() && request.right.trim());
      for (const side of ['left', 'right'] as const) {
        if (!request[side].trim()) continue;
        try {
          const parsed = parseJson(request[side]);
          if (parsed.ok) docs[side] = readDocument(toLineFeeds(request[side])).doc;
          else if (both) return { op: 'diff', ok: false, side, error: parsed.error };
        } catch (cause) {
          report(cause);
          return { op: 'diff', ok: false, side, error: tooDeep() };
        }
      }
      const { left, right } = docs;
      return {
        op: 'diff',
        ok: true,
        result: left && right ? diffJson(left, right) : null,
        repeats: {
          left: left ? countRepeats(left) : 0,
          right: right ? countRepeats(right) : 0,
        },
      };
    }
  }
}

/** Leave a trace of an exception. Never its message, which can quote the document. */
function report(cause: unknown) {
  if (cause instanceof Error) console.error(cause.name, cause.stack?.replace(cause.message, ''));
}

/**
 * Always answers. An operation that throws ran out of stack, of memory or of
 * string length, and without an answer the page would go on showing the result
 * for the document before this one.
 */
export function runOperation(request: Request): Response {
  try {
    return run(request);
  } catch (cause) {
    report(cause);
    const error = tooDeep();
    switch (request.op) {
      case 'validate':
        return { op: 'validate', ok: true, result: { syntax: { ok: false, error } } };
      case 'csv':
      case 'typescript':
        return { op: request.op, ok: true, result: { ok: false, fault: 'too-large' } };
      case 'strict':
        return { op: 'strict', ok: true, output: request.text };
      case 'repair': {
        const result = { ok: false, line: 1, column: 1, tooDeep: true } as const;
        return { op: 'repair', ok: true, result, extras: { ...NO_EXTRAS }, tidied: null };
      }
      case 'diff':
        return { op: 'diff', ok: false, side: 'left', error };
      default:
        return { op: request.op, ok: false, error };
    }
  }
}

/** Buffers to hand over instead of copying. */
export function buffersOf(response: Response): Transferable[] {
  if (response.op !== 'parse' || !response.ok) return [];
  return Object.values(response.doc).flatMap((part) =>
    typeof part === 'number' ? [] : [part.buffer as ArrayBuffer],
  );
}

/** Narrow a Response to the variant matching a given op. */
export type ResponseFor<O extends Request['op']> = Extract<Response, { op: O }>;
