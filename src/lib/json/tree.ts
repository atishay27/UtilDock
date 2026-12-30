/**
 * The rows of the tree viewer, worked out from a flat document.
 *
 * A row is just the number of a value, and only the forty or so on screen are
 * ever turned into anything more. Numbers also tell two repeated keys apart,
 * which their path cannot.
 */

import { ARRAY, isContainer, keyOf, OBJECT, rawOf, STRING, unquote, type JsonDocument } from './document';

export interface Row {
  id: number;
  depth: number;
  /** Object key or array index; null for the root. */
  key: string | null;
  keyIsIndex: boolean;
  kind: number;
  /** Primitives only: what a string says, and anything else as it was typed. */
  value?: string;
  /** Containers only. */
  childCount?: number;
  expandable: boolean;
  expanded: boolean;
}

function childPath(parent: string, key: string, isIndex: boolean): string {
  if (isIndex) return `${parent}[${key}]`;
  return /^[A-Za-z_$][\w$]*$/.test(key) ? `${parent}.${key}` : `${parent}[${JSON.stringify(key)}]`;
}

const nameOf = (doc: JsonDocument, node: number) =>
  doc.keyTo[node] ? keyOf(doc, node) : String(doc.index[node]);

/** `$.users[0].email`, which is the same for each repeat of a key. */
export function pathOf(doc: JsonDocument, node: number): string {
  const steps: number[] = [];
  for (let at = node; at > 0; at = doc.parent[at]!) steps.push(at);
  return steps.reduceRight((path, at) => childPath(path, nameOf(doc, at), !doc.keyTo[at]), '$');
}

/** The values to draw: everything whose containers are all open. */
export function visibleRows(
  doc: JsonDocument,
  isOpen: (node: number) => boolean,
  isShown?: (node: number) => boolean,
): number[] {
  const rows: number[] = [];
  for (let node = 0; node < doc.length; ) {
    if (!isShown || isShown(node)) rows.push(node);
    node = isContainer(doc, node) && !isOpen(node) ? doc.end[node]! : node + 1;
  }
  return rows;
}

export function describeRow(doc: JsonDocument, node: number, isOpen: boolean): Row {
  let depth = 0;
  for (let at = doc.parent[node]!; at >= 0; at = doc.parent[at]!) depth++;
  const kind = doc.kind[node]!;
  const container = isContainer(doc, node);
  const raw = container ? undefined : rawOf(doc, node);
  return {
    id: node,
    depth,
    key: node === 0 ? null : nameOf(doc, node),
    keyIsIndex: !doc.keyTo[node],
    kind,
    value: raw !== undefined && kind === STRING ? unquote(raw) : raw,
    childCount: container ? doc.size[node] : undefined,
    expandable: container && doc.size[node]! > 0,
    expanded: container && isOpen,
  };
}

/** Every container in the document, for "expand all". */
export function allContainers(doc: JsonDocument, limit = 50_000): Set<number> {
  const open = new Set<number>();
  for (let node = 0; node < doc.length && open.size < limit; node++) {
    if (isContainer(doc, node)) open.add(node);
  }
  return open;
}

/** Containers down to `depth` levels, used for the default view. */
export function containersToDepth(doc: JsonDocument, depth: number): Set<number> {
  const open = new Set<number>();
  const visit = (node: number, level: number) => {
    if (level >= depth || !isContainer(doc, node)) return;
    open.add(node);
    for (let child = node + 1; child < doc.end[node]!; child = doc.end[child]!) visit(child, level + 1);
  };
  visit(0, 0);
  return open;
}

export interface SearchOutcome {
  /** How many values matched the query itself. */
  count: number;
  isMatch: (node: number) => boolean;
  /** Matched, or leads to one that did. */
  isVisible: (node: number) => boolean;
  /** Has a match somewhere inside, so it has to be open. */
  isAncestor: (node: number) => boolean;
}

const MATCH = 1;
const ANCESTOR = 2;

/** Find values whose key or own text contains `query` (case-insensitive). */
export function search(doc: JsonDocument, query: string): SearchOutcome | null {
  const needle = query.trim().toLowerCase();
  if (!needle) return null;

  const marks = new Uint8Array(doc.length);
  let count = 0;
  for (let node = 0; node < doc.length; node++) {
    const kind = doc.kind[node]!;
    const isHit =
      (node > 0 && nameOf(doc, node).toLowerCase().includes(needle)) ||
      (kind !== OBJECT &&
        kind !== ARRAY &&
        (kind === STRING ? unquote(rawOf(doc, node)) : rawOf(doc, node)).toLowerCase().includes(needle));
    if (!isHit) continue;
    count++;
    marks[node]! |= MATCH;
    for (let at = doc.parent[node]!; at >= 0 && !(marks[at]! & ANCESTOR); at = doc.parent[at]!) {
      marks[at]! |= ANCESTOR;
    }
  }
  return {
    count,
    isMatch: (node) => (marks[node]! & MATCH) !== 0,
    isVisible: (node) => marks[node] !== 0,
    isAncestor: (node) => (marks[node]! & ANCESTOR) !== 0,
  };
}
