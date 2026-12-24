/**
 * JSON highlighting that tolerates comments.
 *
 * The stock grammar has no comment token, and its error recovery would read the
 * words inside one as values. So it is handed the document with the comments cut
 * out of its parse ranges, and they are painted separately. Trailing commas are
 * left to its recovery, which copes.
 */

import { jsonLanguage } from '@codemirror/lang-json';
import { Language, LanguageSupport } from '@codemirror/language';
import { RangeSetBuilder, type EditorState } from '@codemirror/state';
import { Decoration, EditorView, ViewPlugin, type ViewUpdate } from '@codemirror/view';
import { Parser, type Input, type PartialParse, type TreeFragment } from '@lezer/common';

import { analyse, type Range } from './json/comments';

/** `ranges` with every hole cut out of them. */
function without(ranges: readonly Range[], holes: Range[]): Range[] {
  const kept: Range[] = [];
  for (const range of ranges) {
    let from = range.from;
    for (const hole of holes) {
      if (hole.to <= from || hole.from >= range.to) continue;
      if (hole.from > from) kept.push({ from, to: hole.from });
      from = hole.to;
    }
    if (from < range.to) kept.push({ from, to: range.to });
  }
  /* The tree starts where the first range does, and the editor reads it from 0:
     a document that opens with a comment needs an empty range to anchor it. */
  if (kept[0]?.from !== 0) kept.unshift({ from: 0, to: 0 });
  return kept;
}

class CommentSkippingParser extends Parser {
  createParse(
    input: Input,
    fragments: readonly TreeFragment[],
    ranges: readonly Range[],
  ): PartialParse {
    const { comments } = analyse(input.read(0, input.length));
    return comments.length
      ? jsonLanguage.parser.startParse(input, [], without(ranges, comments))
      : jsonLanguage.parser.startParse(input, fragments, ranges);
  }
}

const mark = Decoration.mark({ class: 'cm-jsonComment' });

function paint(state: EditorState) {
  const builder = new RangeSetBuilder<Decoration>();
  for (const { from, to } of analyse(state.doc.toString()).comments) builder.add(from, to, mark);
  return builder.finish();
}

const commentMarks = ViewPlugin.fromClass(
  class {
    decorations;
    constructor(view: EditorView) {
      this.decorations = paint(view.state);
    }
    update(update: ViewUpdate) {
      if (update.docChanged) this.decorations = paint(update.state);
    }
  },
  { decorations: (plugin) => plugin.decorations },
);

const language = new Language(jsonLanguage.data, new CommentSkippingParser(), [], 'json');

export function jsonc(): LanguageSupport {
  return new LanguageSupport(language, [commentMarks]);
}
