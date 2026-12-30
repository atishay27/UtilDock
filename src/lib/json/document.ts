/**
 * A JSON document as a flat table of values, each one a range of the source text.
 *
 * `JSON.parse` cannot be used for anything that is shown or written back: it
 * rounds 12345678901234567890, drops every repeated key but the last, moves a key
 * like "10" to the front and treats `__proto__` specially. Here nothing is
 * converted, so what comes out is spelled as it was typed.
 *
 * Values are numbered in document order, which puts everything inside a value
 * straight after it, up to `end`. Nothing here is recursive, so deep nesting
 * cannot run out of stack, and typed arrays cross the worker boundary cheaply.
 *
 * Dependency-free on purpose: the tree viewer imports it on the main thread.
 */

import type { JsonStats } from './types';

export const OBJECT = 1;
export const ARRAY = 2;
export const STRING = 3;
export const NUMBER = 4;
export const BOOLEAN = 5;
export const NULL = 6;

export interface JsonDocument {
  text: string;
  /** How many values there are. The arrays below may be longer. */
  length: number;
  kind: Uint8Array;
  /** The value's own text. */
  from: Uint32Array;
  to: Uint32Array;
  /** The quoted key of an object's field. Both are 0 for anything else. */
  keyFrom: Uint32Array;
  keyTo: Uint32Array;
  /** The container this is in, or -1 for the root. */
  parent: Int32Array;
  /** Position in the container. */
  index: Uint32Array;
  /** How many values are directly inside. */
  size: Uint32Array;
  /** The number of the first value that comes after everything inside this one. */
  end: Uint32Array;
}

export interface Comment {
  text: string;
  /** `//`, so nothing may follow it on its line. */
  line: boolean;
  newlineBefore: boolean;
}

/** Comments and trailing commas by the value they belong to. Empty in most documents. */
export interface Loose {
  /** Before the root, and after it. */
  head: Comment[];
  tail: Comment[];
  /** Above a field or item. */
  leading: Map<number, Comment[]>;
  /** Between a key and its colon, and between the colon and the value. */
  afterKey: Map<number, Comment[]>;
  beforeValue: Map<number, Comment[]>;
  /** On the same line, after a value or its comma. */
  after: Map<number, Comment[]>;
  /** On the line of a container's opening bracket, and before its closing one. */
  opening: Map<number, Comment[]>;
  dangling: Map<number, Comment[]>;
  /** Containers whose last value is followed by a comma. */
  trailingCommas: Set<number>;
}

export const isContainer = (doc: JsonDocument, node: number) => doc.kind[node]! <= ARRAY;

function addTo(map: Map<number, Comment[]>, node: number, found: Comment[]) {
  if (!found.length) return;
  const known = map.get(node);
  if (known) known.push(...found);
  else map.set(node, found);
}

/** Reads text that `parseJson` has accepted, so it checks nothing. */
export function readDocument(text: string): { doc: JsonDocument; loose: Loose } {
  let capacity = Math.max(16, text.length >> 3);
  const doc: JsonDocument = {
    text,
    length: 0,
    kind: new Uint8Array(capacity),
    from: new Uint32Array(capacity),
    to: new Uint32Array(capacity),
    keyFrom: new Uint32Array(capacity),
    keyTo: new Uint32Array(capacity),
    parent: new Int32Array(capacity),
    index: new Uint32Array(capacity),
    size: new Uint32Array(capacity),
    end: new Uint32Array(capacity),
  };
  const grow = () => {
    capacity *= 2;
    const wider = <T extends Uint8Array | Uint32Array | Int32Array>(old: T): T => {
      const next = new (old.constructor as new (length: number) => T)(capacity);
      next.set(old);
      return next;
    };
    doc.kind = wider(doc.kind);
    doc.from = wider(doc.from);
    doc.to = wider(doc.to);
    doc.keyFrom = wider(doc.keyFrom);
    doc.keyTo = wider(doc.keyTo);
    doc.parent = wider(doc.parent);
    doc.index = wider(doc.index);
    doc.size = wider(doc.size);
    doc.end = wider(doc.end);
  };

  const loose: Loose = {
    head: [],
    tail: [],
    leading: new Map(),
    afterKey: new Map(),
    beforeValue: new Map(),
    after: new Map(),
    opening: new Map(),
    dangling: new Map(),
    trailingCommas: new Set(),
  };

  let at = 0;
  /** Comments since the last token, and whether a line ended since the last of either. */
  let found: Comment[] = [];
  let newline = false;

  /** Moves to the next token and returns its first character, or NaN at the end. */
  const next = (): number => {
    newline = false;
    for (;;) {
      const code = text.charCodeAt(at);
      if (code === 47 /* / */) {
        const line = text.charCodeAt(at + 1) === 47;
        const from = at;
        if (line) {
          while (at < text.length && text.charCodeAt(at) !== 10 && text.charCodeAt(at) !== 13) at++;
        } else at = text.indexOf('*/', at + 2) + 2;
        found.push({ text: text.slice(from, at), line, newlineBefore: newline });
        newline = false;
      } else if (code <= 32) {
        if (code === 10) newline = true;
        at++;
      } else return code;
    }
  };

  const string = () => {
    for (at++; text.charCodeAt(at) !== 34; at++) if (text.charCodeAt(at) === 92) at++;
    at++;
  };

  /** Takes the comments that end the current line. `[1, /* two *\/ 2]` is not one. */
  const sameLine = (code: number): Comment[] => {
    if (!found.length) return found;
    let count = 0;
    while (count < found.length && !found[count]!.newlineBefore) count++;
    const endsLine =
      count < found.length ||
      newline ||
      found[count - 1]!.line ||
      code === 44 /* , */ ||
      code === 93 /* ] */ ||
      code === 125; /* } */
    return endsLine ? found.splice(0, count) : [];
  };

  /** The container being read, or -1 outside all of them. */
  let open = -1;
  /** The value that was just finished, if any. */
  let done = -1;
  /** A key that is waiting for its value. */
  let keyFrom = 0;
  let keyTo = 0;
  let comma = false;

  for (;;) {
    const code = next();

    if (done >= 0) {
      if (open < 0) {
        loose.tail = found;
        break;
      }
      addTo(loose.after, done, sameLine(code));
      if (code === 44) {
        // What is left in `found` belongs to whatever comes next.
        const carried = found;
        found = [];
        at++;
        const after = next();
        addTo(loose.after, done, sameLine(after));
        found = carried.concat(found);
        done = -1;
        comma = true;
        continue;
      }
    }

    if (code === 93 || code === 125) {
      addTo(loose.dangling, open, found);
      found = [];
      if (comma) loose.trailingCommas.add(open);
      comma = false;
      at++;
      doc.to[open] = at;
      doc.end[open] = doc.length;
      done = open;
      open = doc.parent[open]!;
      continue;
    }

    const node = doc.length++;
    if (node === capacity) grow();
    comma = false;
    if (open < 0) loose.head = found;
    else addTo(loose.leading, node, found);
    found = [];

    let first = code;
    if (open >= 0 && doc.kind[open] === OBJECT) {
      keyFrom = at;
      string();
      keyTo = at;
      next(); // the colon
      addTo(loose.afterKey, node, found);
      found = [];
      at++;
      first = next();
      addTo(loose.beforeValue, node, found);
      found = [];
      doc.keyFrom[node] = keyFrom;
      doc.keyTo[node] = keyTo;
    }

    doc.parent[node] = open;
    if (open >= 0) doc.index[node] = doc.size[open]!++;
    doc.from[node] = at;

    if (first === 123 /* { */ || first === 91 /* [ */) {
      doc.kind[node] = first === 123 ? OBJECT : ARRAY;
      at++;
      open = node;
      done = -1;
      const inside = next();
      addTo(loose.opening, node, sameLine(inside));
      continue;
    }

    if (first === 34 /* " */) {
      doc.kind[node] = STRING;
      string();
    } else {
      doc.kind[node] =
        first === 110 /* n */ ? NULL : first === 116 /* t */ || first === 102 /* f */ ? BOOLEAN : NUMBER;
      for (at++; ; at++) {
        const char = text.charCodeAt(at);
        // Whitespace, a comma, a closing bracket, a comment or the end.
        if (!(char > 32) || char === 44 || char === 93 || char === 125 || char === 47) break;
      }
    }
    doc.to[node] = at;
    doc.end[node] = node + 1;
    done = node;
  }

  return { doc, loose };
}

// --- Reading it ----------------------------------------------------------------

/** What a quoted string says. */
export function unquote(raw: string): string {
  return raw.includes('\\') ? (JSON.parse(raw) as string) : raw.slice(1, -1);
}

export const rawOf = (doc: JsonDocument, node: number) => doc.text.slice(doc.from[node], doc.to[node]);
export const keyOf = (doc: JsonDocument, node: number) =>
  unquote(doc.text.slice(doc.keyFrom[node], doc.keyTo[node]));

/** The values directly inside a container, in document order. */
export function childrenOf(doc: JsonDocument, node: number): number[] {
  const children: number[] = [];
  for (let child = node + 1; child < doc.end[node]!; child = doc.end[child]!) children.push(child);
  return children;
}

/** The keys an object holds more than once. */
export function repeatedIn(doc: JsonDocument, fields: number[]): Set<string> {
  const seen = new Set<string>();
  const repeated = new Set<string>();
  for (const field of fields) {
    const key = keyOf(doc, field);
    if (seen.has(key)) repeated.add(key);
    seen.add(key);
  }
  return repeated;
}

/** Keys that appear again in the same object, once for each time they do. */
export function countRepeats(doc: JsonDocument): number {
  let count = 0;
  for (let node = 0; node < doc.length; node++) {
    if (doc.kind[node] !== OBJECT || doc.size[node]! < 2) continue;
    const seen = new Set<string>();
    for (const field of childrenOf(doc, node)) seen.add(keyOf(doc, field));
    count += doc.size[node]! - seen.size;
  }
  return count;
}

/** The counts shown in the status bars, repeated keys included. `skip` leaves values out. */
export function statsOf(doc: JsonDocument, skip?: Set<number>): JsonStats {
  const stats: JsonStats = { keys: 0, values: 0, arrays: 0, objects: 0, depth: 0 };
  const depths = new Uint32Array(doc.length);
  for (let node = 0; node < doc.length; node++) {
    if (skip?.has(node)) continue;
    const parent = doc.parent[node]!;
    const depth = parent < 0 ? 1 : depths[parent]! + 1;
    depths[node] = depth;
    if (depth > stats.depth) stats.depth = depth;
    if (doc.keyTo[node]) stats.keys++;
    if (doc.kind[node] === OBJECT) stats.objects++;
    else if (doc.kind[node] === ARRAY) stats.arrays++;
    else stats.values++;
  }
  return stats;
}
