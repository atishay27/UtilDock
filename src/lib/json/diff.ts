/**
 * Structural JSON comparison: what changed in the data, however it is written.
 *
 * Objects match by key name, so reordering keys is never a change. Arrays match
 * by longest-common-subsequence over element identity, so an insertion at the
 * front is one addition rather than a rewrite of everything after it; elements
 * with an `id`-like field are tracked across a reorder and reported as moved.
 *
 * It reads source text, never parsed values, so two long ids that JavaScript
 * would round to the same number are different here, and a repeated key counts.
 */

import {
  ARRAY,
  childrenOf,
  isContainer,
  keyOf,
  NUMBER,
  OBJECT,
  rawOf,
  STRING,
  unquote,
  type JsonDocument,
} from './document';
import { canonicalNumber, plainNumber } from './numbers';

export type ChangeKind = 'added' | 'removed' | 'changed' | 'moved';

export interface DiffResult {
  counts: Record<ChangeKind, number>;
  identical: boolean;
  /** Identical, and laid out the same too: only the spelling of some values differs. */
  spelling: boolean;
}

/** LCS table cap — 4M cells is a 16 MB Uint32Array. Beyond it, match by identity. */
const LCS_CELL_LIMIT = 4_000_000;

/**
 * Gives every value in both documents a number, the same for equal values. It
 * goes from the last value to the first, so what is inside a container already
 * has its number when the container is reached.
 */
class Values {
  private ids = new Map<string, number>();

  private id(text: string): number {
    let id = this.ids.get(text);
    if (id === undefined) this.ids.set(text, (id = this.ids.size));
    return id;
  }

  of(doc: JsonDocument): Uint32Array {
    const values = new Uint32Array(doc.length);
    for (let node = doc.length - 1; node >= 0; node--) {
      const kind = doc.kind[node]!;
      if (kind === OBJECT) {
        /* Order means nothing between two keys, and everything between two
           values of one repeated key: the sort is stable. */
        const fields = childrenOf(doc, node)
          .map((field) => ({ key: this.id(`k${keyOf(doc, field)}`), value: values[field] }))
          .sort((a, b) => a.key - b.key);
        values[node] = this.id(`{${fields.map(({ key, value }) => `${key}:${value}`).join()}`);
      } else if (kind === ARRAY) {
        values[node] = this.id(`[${childrenOf(doc, node).map((item) => values[item]).join()}`);
      } else if (kind === STRING) values[node] = this.id(`"${unquote(rawOf(doc, node))}`);
      else if (kind === NUMBER) values[node] = this.id(`#${canonicalNumber(rawOf(doc, node))}`);
      else values[node] = this.id(rawOf(doc, node));
    }
    return values;
  }
}

/** One document with everything the comparison asks about it. */
interface Side {
  doc: JsonDocument;
  values: Uint32Array;
}

// --- Array alignment -------------------------------------------------------

interface Pairing {
  l: number | null;
  r: number | null;
  moved?: boolean;
}

const ID_KEYS = ['id', '_id', 'uuid', 'key', 'slug', 'name'];

/**
 * An element's identity for matching. An `id`-like field is strong: the same
 * record wherever it sits. Failing that, an object's key signature pairs
 * same-shaped records so the diff lands on the fields that differ.
 */
function hashOf({ doc, values }: Side, node: number): string {
  const kind = doc.kind[node]!;
  if (kind === ARRAY) return `[${doc.size[node]}`;
  if (kind === OBJECT) {
    // The last of a repeated key, as programs read it.
    const fields = new Map(childrenOf(doc, node).map((field) => [keyOf(doc, field), field]));
    for (const idKey of ID_KEYS) {
      const field = fields.get(idKey);
      if (field === undefined) continue;
      const raw = rawOf(doc, field);
      if (doc.kind[field] === STRING) return `#${idKey}:${unquote(raw)}`;
      // Spelled as a string would be, so that 7 still meets "7".
      if (doc.kind[field] === NUMBER) return `#${idKey}:${plainNumber(raw)}`;
    }
    return `{${[...fields.keys()].sort().join(',')}`;
  }
  return `=${values[node]}`;
}

function alignArray(left: Side, right: Side, leftItems: number[], rightItems: number[]): Pairing[] {
  const leftHashes = leftItems.map((item) => hashOf(left, item));
  const rightHashes = rightItems.map((item) => hashOf(right, item));

  // The subsequence aligns better but its table is quadratic. Past the cap,
  // match on identity: linear, and on arrays that large (records with ids) it
  // lands in the same place anyway.
  const pairs =
    leftItems.length * rightItems.length > LCS_CELL_LIMIT
      ? anchorPairs(leftHashes, rightHashes)
      : recoverMoves(lcsPairs(leftHashes, rightHashes), leftHashes, rightHashes);

  return pairReplacedScalars(
    pairs,
    (index) => !isContainer(left.doc, leftItems[index]!),
    (index) => !isContainer(right.doc, rightItems[index]!),
  );
}

/**
 * A dropped scalar immediately followed by an arriving one is a replacement:
 * `[1,2,3]` against `[1,5,3]` changed an element, it did not delete and add.
 *
 * Containers are excluded — pairing two unrelated objects would turn a clean
 * "this left, that arrived" into a misleading field-by-field comparison.
 */
function pairReplacedScalars(
  pairs: Pairing[],
  isLeftScalar: (index: number) => boolean,
  isRightScalar: (index: number) => boolean,
): Pairing[] {
  const out: Pairing[] = [];
  let index = 0;

  while (index < pairs.length) {
    let afterRemovals = index;
    while (afterRemovals < pairs.length && pairs[afterRemovals]!.l !== null && pairs[afterRemovals]!.r === null) {
      afterRemovals++;
    }
    let afterAdditions = afterRemovals;
    while (afterAdditions < pairs.length && pairs[afterAdditions]!.l === null && pairs[afterAdditions]!.r !== null) {
      afterAdditions++;
    }

    const removals = pairs.slice(index, afterRemovals);
    const additions = pairs.slice(afterRemovals, afterAdditions);

    if (removals.length === 0 && additions.length === 0) {
      out.push(pairs[index]!);
      index++;
      continue;
    }

    let zipped = 0;
    const shared = Math.min(removals.length, additions.length);
    while (
      zipped < shared &&
      isLeftScalar(removals[zipped]!.l!) &&
      isRightScalar(additions[zipped]!.r!)
    ) {
      out.push({ l: removals[zipped]!.l, r: additions[zipped]!.r });
      zipped++;
    }
    for (let i = zipped; i < removals.length; i++) out.push(removals[i]!);
    for (let i = zipped; i < additions.length; i++) out.push(additions[i]!);
    index = afterAdditions;
  }

  return out;
}

/**
 * Linear alignment for large arrays: claim the first unclaimed left element of
 * matching identity, then read out in right order, flushing dropped elements.
 *
 * This is the path that matters for real data. A 20k-record export against the
 * same export minus one record must report one removal, not 20k edits.
 */
function anchorPairs(leftHashes: string[], rightHashes: string[]): Pairing[] {
  const unclaimed = new Map<string, number[]>();
  leftHashes.forEach((hash, index) => {
    const bucket = unclaimed.get(hash);
    if (bucket) bucket.push(index);
    else unclaimed.set(hash, [index]);
  });

  const matchOf = new Int32Array(rightHashes.length).fill(-1);
  const claimed = new Uint8Array(leftHashes.length);
  rightHashes.forEach((hash, index) => {
    const bucket = unclaimed.get(hash);
    const match = bucket?.shift();
    if (match === undefined) return;
    matchOf[index] = match;
    claimed[match] = 1;
  });

  const pairs: Pairing[] = [];
  let cursor = 0;
  let highWater = -1;

  const flushTo = (limit: number) => {
    while (cursor < limit) {
      if (!claimed[cursor]) pairs.push({ l: cursor, r: null });
      cursor++;
    }
  };

  for (let index = 0; index < rightHashes.length; index++) {
    const match = matchOf[index]!;
    if (match < 0) {
      pairs.push({ l: null, r: index });
      continue;
    }
    flushTo(match);
    if (cursor === match) cursor++;
    // An element that jumped backwards past one already read is out of order.
    const moved = match < highWater;
    if (!moved) highWater = match;
    pairs.push({ l: match, r: index, moved });
  }
  flushTo(leftHashes.length);

  return pairs;
}

function lcsPairs(a: string[], b: string[]): Pairing[] {
  const n = a.length;
  const m = b.length;
  const width = m + 1;
  const dp = new Uint32Array((n + 1) * width);

  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i * width + j] =
        a[i] === b[j]
          ? dp[(i + 1) * width + j + 1]! + 1
          : Math.max(dp[(i + 1) * width + j]!, dp[i * width + j + 1]!);
    }
  }

  const pairs: Pairing[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      pairs.push({ l: i, r: j });
      i++;
      j++;
    } else if (dp[(i + 1) * width + j]! >= dp[i * width + j + 1]!) {
      pairs.push({ l: i, r: null });
      i++;
    } else {
      pairs.push({ l: null, r: j });
      j++;
    }
  }
  while (i < n) pairs.push({ l: i++, r: null });
  while (j < m) pairs.push({ l: null, r: j++ });
  return pairs;
}

/**
 * An `id`-carrying element the subsequence could not keep in place has not left
 * the document, it moved. Rejoining the halves turns a deletion plus an
 * addition back into one record in a new position.
 */
function recoverMoves(pairs: Pairing[], leftHashes: string[], rightHashes: string[]): Pairing[] {
  const removals = new Map<string, number[]>();
  pairs.forEach((pair, index) => {
    if (pair.l === null || pair.r !== null) return;
    const hash = leftHashes[pair.l]!;
    if (!hash.startsWith('#')) return;
    const bucket = removals.get(hash);
    if (bucket) bucket.push(index);
    else removals.set(hash, [index]);
  });
  if (removals.size === 0) return pairs;

  const merged = new Set<number>();
  pairs.forEach((pair, index) => {
    if (pair.l !== null || pair.r === null) return;
    const bucket = removals.get(rightHashes[pair.r]!);
    const from = bucket?.shift();
    if (from === undefined) return;
    merged.add(from);
    pairs[index] = { l: pairs[from]!.l, r: pair.r, moved: true };
  });

  return merged.size === 0 ? pairs : pairs.filter((_, index) => !merged.has(index));
}

// --- The comparison --------------------------------------------------------

/** Whether everything around the values is the same, and only their spelling differs. */
function sameLayout(left: JsonDocument, right: JsonDocument): boolean {
  if (left.length !== right.length) return false;
  let leftAt = 0;
  let rightAt = 0;
  /** Compares what lies between the last token on each side and the next one. */
  const upTo = (leftNext: number, rightNext: number) =>
    left.text.slice(leftAt, leftNext) === right.text.slice(rightAt, rightNext);

  for (let node = 0; node < left.length; node++) {
    if (left.kind[node] !== right.kind[node]) return false;
    if (left.keyTo[node]) {
      if (!right.keyTo[node] || !upTo(left.keyFrom[node]!, right.keyFrom[node]!)) return false;
      if (keyOf(left, node) !== keyOf(right, node)) return false;
      leftAt = left.keyTo[node]!;
      rightAt = right.keyTo[node]!;
    }
    if (!isContainer(left, node)) {
      if (!upTo(left.from[node]!, right.from[node]!)) return false;
      leftAt = left.to[node]!;
      rightAt = right.to[node]!;
    }
  }
  return upTo(left.text.length, right.text.length);
}

export function diffJson(left: JsonDocument, right: JsonDocument): DiffResult {
  const values = new Values();
  const a: Side = { doc: left, values: values.of(left) };
  const b: Side = { doc: right, values: values.of(right) };
  const counts: Record<ChangeKind, number> = { added: 0, removed: 0, changed: 0, moved: 0 };

  /** Pairs still to compare. Only the counts are wanted, so their order is no matter. */
  const pairs: { l: number; r: number; moved?: boolean }[] = [{ l: 0, r: 0 }];

  for (let pair = pairs.pop(); pair; pair = pairs.pop()) {
    const { l, r, moved } = pair;
    if (a.values[l] === b.values[r]) {
      if (moved) counts.moved++;
    } else if (left.kind[l] === OBJECT && right.kind[r] === OBJECT) {
      /* The last value of a key is the one programs use, so repeats are paired
         from the last one backwards. */
      const byKey = new Map<string, number[]>();
      for (const field of childrenOf(right, r)) {
        const key = keyOf(right, field);
        const same = byKey.get(key);
        if (same) same.push(field);
        else byKey.set(key, [field]);
      }
      let unmatched = right.size[r]!;
      for (const field of childrenOf(left, l).reverse()) {
        const match = byKey.get(keyOf(left, field))?.pop();
        if (match === undefined) counts.removed++;
        else {
          pairs.push({ l: field, r: match });
          unmatched--;
        }
      }
      counts.added += unmatched;
    } else if (left.kind[l] === ARRAY && right.kind[r] === ARRAY) {
      const leftItems = childrenOf(left, l);
      const rightItems = childrenOf(right, r);
      for (const { l: from, r: to, moved } of alignArray(a, b, leftItems, rightItems)) {
        if (from !== null && to !== null) pairs.push({ l: leftItems[from]!, r: rightItems[to]!, moved });
        else if (from !== null) counts.removed++;
        else counts.added++;
      }
    } else counts.changed++;
  }

  const identical = a.values[0] === b.values[0];
  return { counts, identical, spelling: identical && sameLayout(left, right) };
}
