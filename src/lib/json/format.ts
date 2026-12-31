/**
 * Writes a document out again: indented or minified, keys sorted, nulls dropped,
 * comments kept or removed.
 *
 * It copies ranges of the source text and never writes a parsed value, so every
 * number, string and key keeps its spelling. A comment belongs to the field or
 * item it sits above or beside: it moves with it when keys are sorted and goes
 * with it when a null is dropped.
 */

import {
  childrenOf,
  isContainer,
  keyOf,
  NULL,
  OBJECT,
  rawOf,
  readDocument,
  repeatedIn,
  type Comment,
  type JsonDocument,
} from './document';
import { toLineFeeds } from './types';

export type IndentStyle = '2' | '3' | '4' | 'tab';

export interface WriteOptions {
  /** Null writes everything on one line. */
  indent: IndentStyle | null;
  /** Sort object keys alphabetically — makes diffs of generated JSON stable. */
  sortKeys?: boolean;
  /**
   * Drop every object field whose value is `null`.
   *
   * Nulls sitting in an array are left where they are: removing one shifts every
   * index after it. A repeated key is left alone too: in `{"a":2,"a":null}` the
   * null hides the 2, and dropping it would bring the 2 back.
   *
   * Objects and arrays left empty by this are also kept — collapsing them is a
   * different rule, and guessing at it would be a second unannounced edit.
   */
  removeNulls?: boolean;
  /** `strict` keeps neither, `comments` keeps comments, `all` trailing commas as well. */
  keep: 'strict' | 'comments' | 'all';
}

export interface Written {
  output: string;
  doc: JsonDocument;
  /** The fields `removeNulls` left out. */
  dropped: Set<number>;
}

/** The text must already have passed `parseJson`. */
export function writeDocument(source: string, options: WriteOptions): Written {
  const { doc, loose } = readDocument(toLineFeeds(source));
  const { sortKeys, removeNulls } = options;
  const flat = options.indent === null;
  const unit = flat ? '' : options.indent === 'tab' ? '\t' : ' '.repeat(Number(options.indent));
  const comments = !flat && options.keep !== 'strict';
  const commas = !flat && options.keep === 'all';
  const colon = flat ? ':' : ': ';
  const dropped = new Set<number>();

  /** What to write inside a container, and in which order. */
  const membersOf = (node: number): number[] => {
    let members = childrenOf(doc, node);
    if (doc.kind[node] !== OBJECT) return members;
    if (removeNulls && members.some((field) => doc.kind[field] === NULL)) {
      const repeated = repeatedIn(doc, members);
      members = members.filter((field) => {
        if (doc.kind[field] !== NULL || repeated.has(keyOf(doc, field))) return true;
        dropped.add(field);
        return false;
      });
    }
    if (sortKeys && members.length > 1) {
      members = members
        .map((field) => ({ field, key: keyOf(doc, field) }))
        .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
        .map(({ field }) => field);
    }
    return members;
  };

  const pads = [''];
  const padAt = (depth: number) => {
    while (pads.length <= depth) pads.push(pads[pads.length - 1]! + unit);
    return pads[depth]!;
  };

  /** Re-indent the continuation lines of a `*`-ruled block comment. */
  const comment = ({ text }: Comment, pad: string) =>
    text.replace(/\n[ \t]*(?=\*)/g, `\n${pad} `);

  /**
   * Same-line comments; nothing may follow a `//` on its line. Each one after that
   * gets its own, as it will when this is read again and belongs to what follows.
   */
  const beside = (found: Comment[] | undefined, pad: string) => {
    let out = '';
    let ended = false;
    for (const item of found ?? []) {
      out += `${ended ? `\n${pad}` : ' '}${comment(item, pad)}`;
      ended ||= item.line;
    }
    return out;
  };
  /** The same between a key and its value, where something always follows. */
  const between = (found: Comment[] | undefined, pad: string, space: string) =>
    found ? beside(found, pad) + (found[found.length - 1]!.line ? `\n${pad}` : space) : space;

  const parts: string[] = [];
  /** The containers being written, outermost first. */
  const stack: { node: number; members: number[]; at: number }[] = [];

  /** Writes a value, or as much of it as comes before its first member. */
  const begin = (node: number) => {
    if (!isContainer(doc, node)) {
      parts.push(rawOf(doc, node));
      return;
    }
    const members = membersOf(node);
    const [open, close] = doc.kind[node] === OBJECT ? ['{', '}'] : ['[', ']'];
    const opening = comments ? loose.opening.get(node) : undefined;
    if (!members.length && !opening && !(comments && loose.dangling.has(node))) {
      parts.push(open + close);
      return;
    }
    parts.push(open);
    if (opening) parts.push(beside(opening, padAt(stack.length + 1)));
    stack.push({ node, members, at: 0 });
  };

  if (comments) for (const item of loose.head) parts.push(`${comment(item, '')}\n`);
  begin(0);

  while (stack.length) {
    const top = stack[stack.length - 1]!;
    const { node, members } = top;
    const depth = stack.length;
    const pad = padAt(depth);

    if (top.at > 0) {
      // The member before this point is finished, whatever it held.
      if (top.at < members.length || (commas && loose.trailingCommas.has(node))) parts.push(',');
      if (comments) parts.push(beside(loose.after.get(members[top.at - 1]!), pad));
    }

    if (top.at === members.length) {
      stack.pop();
      if (!flat) {
        if (comments) {
          for (const item of loose.dangling.get(node) ?? []) parts.push(`\n${pad}${comment(item, pad)}`);
        }
        parts.push(`\n${padAt(depth - 1)}`);
      }
      parts.push(doc.kind[node] === OBJECT ? '}' : ']');
      continue;
    }

    const member = members[top.at++]!;
    if (!flat) parts.push('\n', pad);
    if (comments) {
      for (const item of loose.leading.get(member) ?? []) parts.push(`${comment(item, pad)}\n${pad}`);
    }
    if (doc.keyTo[member]) {
      parts.push(doc.text.slice(doc.keyFrom[member], doc.keyTo[member]));
      if (comments && (loose.afterKey.has(member) || loose.beforeValue.has(member))) {
        // Not for a bracket, which has to line up with the one that closes it.
        const hang = isContainer(doc, member) ? pad : padAt(depth + 1);
        parts.push(between(loose.afterKey.get(member), hang, ''), ':');
        parts.push(between(loose.beforeValue.get(member), hang, ' '));
      } else parts.push(colon);
    }
    begin(member);
  }

  if (comments) {
    for (const item of loose.tail) parts.push(`${item.newlineBefore ? '\n' : ' '}${comment(item, '')}`);
  }
  return { output: parts.join(''), doc, dropped };
}
