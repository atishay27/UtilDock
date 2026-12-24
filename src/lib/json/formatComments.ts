/**
 * Re-indent a document that has comments, keeping them.
 *
 * `JSON.stringify` cannot do this — the parsed value has no comments in it — so
 * this works from the tokens. A comment belongs to the field or item it sits
 * above or beside, and moves with it when keys are sorted and goes with it when
 * a null is dropped. Trailing commas are not written back.
 *
 * The input must already have passed `parseJson`; nothing here reports errors.
 */

import { tokenize, type Token } from './comments';
import { indentFor, type FormatOptions } from './format';

interface Comment {
  text: string;
  line: boolean;
  newlineBefore: boolean;
}

interface Member {
  leading: Comment[];
  key?: string;
  value: Node;
  /** Comments on the same line, after the value. */
  after: Comment[];
}

type Node =
  | { raw: string }
  | { open: string; opening: Comment[]; members: Member[]; dangling: Comment[] };

function read(text: string, tokens: Token[]) {
  let at = 0;
  const char = () => (at < tokens.length ? text[tokens[at]!.from] : undefined);
  const isComment = (token?: Token) => token?.type === 'line' || token?.type === 'block';
  const toComment = (token: Token): Comment => ({
    text: text.slice(token.from, token.to),
    line: token.type === 'line',
    newlineBefore: token.newlineBefore,
  });

  const comments = (): Comment[] => {
    const found: Comment[] = [];
    while (isComment(tokens[at])) found.push(toComment(tokens[at++]!));
    return found;
  };

  /** Comments that end the current line. `[1, /* two *\/ 2]` is not one. */
  const sameLine = (): Comment[] => {
    let end = at;
    while (isComment(tokens[end]) && !tokens[end]!.newlineBefore) end++;
    const next = tokens[end];
    const endsLine =
      !next ||
      next.newlineBefore ||
      tokens[end - 1]?.type === 'line' ||
      ['}', ']', ','].includes(text[next.from]!);
    if (!endsLine) return [];
    const found = tokens.slice(at, end).map(toComment);
    at = end;
    return found;
  };

  const value = (): Node => {
    const token = tokens[at++]!;
    const open = text[token.from]!;
    if (open !== '{' && open !== '[') return { raw: text.slice(token.from, token.to) };

    const close = open === '{' ? '}' : ']';
    const opening = sameLine();
    const members: Member[] = [];
    let carried: Comment[] = [];

    for (;;) {
      const leading = [...carried, ...comments()];
      carried = [];
      // A trailing comma, left behind by the previous member.
      if (char() === ',') {
        at++;
        carried = leading;
        continue;
      }
      if (char() === close) {
        at++;
        return { open, opening, members, dangling: leading };
      }

      let key: string | undefined;
      if (open === '{') {
        const name = tokens[at++]!;
        key = text.slice(name.from, name.to);
        leading.push(...comments());
        at++; // the colon
        leading.push(...comments());
      }
      const member: Member = { leading, key, value: value(), after: sameLine() };

      const mark = at;
      const beforeComma = comments();
      if (char() === ',') {
        at++;
        carried = beforeComma;
        member.after.push(...sameLine());
      } else {
        at = mark;
      }
      members.push(member);
    }
  };

  return { leading: comments(), root: value(), trailing: comments() };
}

export function formatWithComments(
  text: string,
  options: FormatOptions & { removeNulls?: boolean },
): string {
  const step = indentFor(options.indent);
  const unit = typeof step === 'number' ? ' '.repeat(step) : step;

  /** Re-indent the continuation lines of a `*`-ruled block comment. */
  const comment = ({ text: body }: Comment, pad: string) =>
    body.replace(/\r?\n[ \t]*(?=\*)/g, `\n${pad} `);

  /** Append same-line comments; nothing may follow a `//` on its line. */
  const append = (line: string, found: Comment[], pad: string) => {
    let out = line;
    let ended = false;
    for (const item of found) {
      out += `${ended ? `\n${pad}` : ' '}${comment(item, pad)}`;
      ended = item.line;
    }
    return out;
  };

  const print = (node: Node, depth: number): string => {
    if ('raw' in node) return node.raw;

    const close = node.open === '{' ? '}' : ']';
    let members = node.members;
    if (options.removeNulls && node.open === '{') {
      members = members.filter((m) => !('raw' in m.value && m.value.raw === 'null'));
    }
    if (options.sortKeys && node.open === '{') {
      const name = (m: Member) => JSON.parse(m.key!) as string;
      members = [...members].sort((a, b) => (name(a) < name(b) ? -1 : name(a) > name(b) ? 1 : 0));
    }
    if (!members.length && !node.opening.length && !node.dangling.length) {
      return node.open + close;
    }

    const pad = unit.repeat(depth + 1);
    const lines = [append(node.open, node.opening, pad)];
    members.forEach((member, index) => {
      for (const item of member.leading) lines.push(pad + comment(item, pad));
      const key = member.key === undefined ? '' : `${member.key}: `;
      const comma = index < members.length - 1 ? ',' : '';
      lines.push(append(pad + key + print(member.value, depth + 1) + comma, member.after, pad));
    });
    for (const item of node.dangling) lines.push(pad + comment(item, pad));
    lines.push(unit.repeat(depth) + close);
    return lines.join('\n');
  };

  const { leading, root, trailing } = read(text, tokenize(text));
  let out = [...leading.map((item) => comment(item, '')), print(root, 0)].join('\n');
  for (const item of trailing) {
    out += `${item.newlineBefore ? '\n' : ' '}${comment(item, '')}`;
  }
  return out;
}
