/**
 * Getting whole documents into and out of a CodeMirror editor. Shared by
 * `JsonEditor` and `JsonMergeEditor`, which both keep their text in React state.
 */

import { isolateHistory } from '@codemirror/commands';
import { linter } from '@codemirror/lint';
import { EditorView, ExternalChange } from '@uiw/react-codemirror';

import type { Marker } from '../components/JsonEditor';
import { toLineFeeds } from './json/types';

/** The editor holds every line end as one character, so CRLF text is never equal to its own. */
export const editorHolds = (view: EditorView, text: string) =>
  view.state.doc.toString() === toLineFeeds(text);

/**
 * Replace the document as a step of its own in the undo history. Without the
 * annotation a replacement joins whatever happened in the half second before
 * it, and undoing a tidy would take the paste away with it.
 */
export function writeDoc(view: EditorView, text: string, external = false) {
  view.dispatch({
    changes: { from: 0, to: view.state.doc.length, insert: text },
    // The caret has no exact home in a document that was just replaced.
    selection: { anchor: Math.min(view.state.selection.main.anchor, toLineFeeds(text).length) },
    annotations: external
      ? [isolateHistory.of('full'), ExternalChange.of(true)]
      : isolateHistory.of('full'),
  });
}

/**
 * Keeps an editor in step with the text React hands down.
 *
 * On a large document a render can arrive after more has been typed. Its text is
 * older than the editor's, and writing it would lose what was typed since. So
 * every text the editor reports is noted, and one of those coming back is an
 * echo, not an instruction.
 */
export class DocSync {
  private reported: string[] = [];

  report(text: string) {
    this.reported.push(text);
  }

  receive(view: EditorView, text: string) {
    // The usual case first: reading a large document out to compare it is slow.
    if (text === this.reported.at(-1) || editorHolds(view, text)) this.reported = [];
    else if (!this.reported.includes(text)) {
      this.reported = [];
      writeDoc(view, text, true);
    }
  }
}

/** Reports every change that did not come from `DocSync` itself. */
export function onEdit(sync: DocSync, callback: (text: string) => void) {
  return EditorView.updateListener.of((update) => {
    if (!update.docChanged || update.transactions.some((tr) => tr.annotation(ExternalChange))) return;
    const text = update.state.doc.toString();
    sync.report(text);
    callback(text);
  });
}

/**
 * Calls back with the new text when a paste leaves nothing but what was pasted:
 * into an empty editor, or over everything in it. Whitespace counts as nothing.
 */
export function onWholePaste(callback: (text: string) => void) {
  return EditorView.updateListener.of((update) => {
    if (!update.docChanged || !update.transactions.some((tr) => tr.isUserEvent('input.paste'))) return;
    let last = 0;
    let kept = '';
    update.changes.iterChangedRanges((from, to) => {
      kept += update.startState.sliceDoc(last, from);
      last = to;
    });
    kept += update.startState.sliceDoc(last);
    if (!kept.trim()) callback(update.state.doc.toString());
  });
}

/**
 * Shows the problems a tool found in the worker. The editor can already hold the
 * next document, a shorter one, when it asks for them, and a place past its end
 * throws.
 */
export function replayMarkers(markers: Marker[]) {
  return linter(
    (view) =>
      markers
        .map((marker) => ({
          from: marker.from,
          to: Math.max(marker.to, marker.from + 1),
          severity: marker.severity ?? 'error',
          message: marker.message,
        }))
        .filter(({ from }) => from <= view.state.doc.length),
    { delay: 0 },
  );
}

/** Puts the caret at a 1-based line and column, and brings it into view. */
export function moveCaret(view: EditorView, line: number, column: number) {
  const { doc } = view.state;
  const at = doc.line(Math.max(1, Math.min(line, doc.lines)));
  view.dispatch({
    selection: { anchor: Math.min(at.from + column - 1, at.to) },
    scrollIntoView: true,
  });
}
