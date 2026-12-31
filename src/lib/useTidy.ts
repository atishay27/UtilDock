import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { EditorView } from '@codemirror/view';

import { editorHolds, moveCaret, writeDoc } from './editorDoc';
import { CONFIRM_TIME } from './hooks';
import type { Removed, TidyOptions } from './json/ops';
import { toLineFeeds, type JsonError } from './json/types';
import type { useJsonWorker } from './useJsonWorker';

/** What one Tidy did. In memory only: it holds the visitor's document. */
interface Record {
  before: string;
  /** `before` as an editor reports it, for when Cmd/Ctrl+Z brings it back. */
  beforeInEditor: string;
  after: string;
  automatic: boolean;
  removed: Removed;
}

/**
 * - `ready`: there is text, and nothing to undo
 * - `tidied`: the text is exactly what Tidy produced
 * - `restored`: the text is what it was before an automatic tidy
 */
export type TidyStatus = 'empty' | 'ready' | 'tidied' | 'restored';

export type Tidy = ReturnType<typeof useTidy>;

/**
 * Tidy and Undo tidy for one editor.
 *
 * What is on offer is worked out from the text, never remembered, so that typing
 * and Cmd/Ctrl+Z change it too. Every change to the text has to go through one of
 * the functions returned here.
 */
export function useTidy({
  text,
  setText,
  view,
  run,
  lane,
  auto,
  options,
}: {
  text: string;
  setText: (text: string) => void;
  view: () => EditorView | undefined;
  run: ReturnType<typeof useJsonWorker>;
  /** Tells apart two editors that share a worker. */
  lane: string;
  /** Tidy a whole document as it arrives. */
  auto: boolean;
  options: TidyOptions;
}) {
  const [record, setRecord] = useState<Record | null>(null);
  const [failed, setFailed] = useState<{ text: string; error: JsonError } | null>(null);
  const [already, setAlready] = useState<string | null>(null);
  const [announced, setAnnounced] = useState<'tidied' | 'restored' | 'already' | 'failed' | null>(null);
  /** Counts the times the text was changed by Tidy, for the bar on the panel. */
  const [landed, setLanded] = useState(0);

  const props = useRef({ setText, view, auto, options, record });
  props.current = { setText, view, auto, options, record };

  /** The text as of this moment, which state only catches up with. */
  const latest = useRef(text);
  useLayoutEffect(() => {
    latest.current = text;
  }, [text]);
  const flight = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  /** Text that is already in the editor, or that the editor will be given. */
  const change = useCallback((next: string) => {
    latest.current = next;
    props.current.setText(next);
  }, []);

  /** Write into the editor as a step that Cmd/Ctrl+Z takes back by itself. */
  const write = useCallback(
    (next: string) => {
      const editor = props.current.view();
      if (editor && !editorHolds(editor, next)) writeDoc(editor, next);
      // After the editor, which reports CRLF text without its CRs.
      change(next);
    },
    [change],
  );

  /** `quiet` leaves the caret alone, for a control that is not this editor's own. */
  const tidy = useCallback(
    async (how: { automatic?: boolean; quiet?: boolean; options?: Partial<TidyOptions> } = {}) => {
      const source = latest.current;
      if (!source.trim()) return;
      const id = ++flight.current;
      setAnnounced(null);
      setAlready(null);
      const response = await run(
        { op: 'tidy', text: source, options: { ...props.current.options, ...how.options } },
        `tidy ${lane}`,
      );

      // Something was typed, or another document arrived, while this ran.
      const editor = props.current.view();
      if (flight.current !== id || latest.current !== source) return;
      if (editor && !editorHolds(editor, source)) return;

      if (!response.ok) {
        if (how.automatic) return;
        const { error } = response;
        setFailed({ text: source, error });
        setAnnounced('failed');
        if (editor && !how.quiet && !error.fault) moveCaret(editor, error.line, error.column);
        return;
      }

      const { output, removed } = response;
      const known = props.current.record;
      const again = known?.after === source ? known : null;
      if (output === toLineFeeds(source)) {
        if (how.automatic || again) return;
        setAlready(source);
        setAnnounced('already');
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setAlready(null), CONFIRM_TIME);
        return;
      }

      // A second Tidy with no edit in between still goes back to the original.
      const before = again?.before ?? source;
      setRecord({
        before,
        beforeInEditor: toLineFeeds(before),
        after: output,
        automatic: again ? again.automatic : Boolean(how.automatic),
        removed: {
          comments: (again?.removed.comments ?? 0) + removed.comments,
          trailingCommas: (again?.removed.trailingCommas ?? 0) + removed.trailingCommas,
          nulls: (again?.removed.nulls ?? 0) + removed.nulls,
        },
      });
      write(output);
      setLanded((count) => count + 1);
      setAnnounced('tidied');
    },
    [run, lane, write],
  );

  const undo = useCallback(() => {
    const known = props.current.record;
    // On a long document the button can be a moment behind the typing.
    if (!known || latest.current !== known.after) return;
    flight.current++;
    write(known.before);
    setAnnounced('restored');
  }, [write]);

  /** Drop the original for good, and any tidy still running. */
  const forget = useCallback(() => {
    flight.current++;
    setRecord(null);
    setAnnounced(null);
  }, []);

  /** Text from somewhere else: cleared, swapped, or out of a link. Never tidied. */
  const replace = useCallback(
    (next: string) => {
      forget();
      write(next);
    },
    [forget, write],
  );

  /** A whole document from a file. */
  const load = useCallback(
    (next: string) => {
      replace(next);
      if (props.current.auto) void tidy({ automatic: true });
    },
    [replace, tidy],
  );

  /** A whole document that was pasted, so it is in the editor already. */
  const pasted = useCallback(
    (next: string) => {
      latest.current = next;
      if (props.current.auto) void tidy({ automatic: true });
    },
    [tidy],
  );

  const status: TidyStatus = useMemo(() => {
    if (!text.trim()) return 'empty';
    if (record && record.after !== record.beforeInEditor) {
      if (text === record.after) return 'tidied';
      if (record.automatic && (text === record.before || text === record.beforeInEditor)) return 'restored';
    }
    return 'ready';
  }, [text, record]);

  return {
    status,
    /** What to offer to go back to, and what the last tidy took out of it. */
    original: status === 'tidied' ? record!.before : null,
    removed: status === 'tidied' ? record!.removed : null,
    already: already !== null && already === text,
    error: failed && failed.text === text ? failed.error : null,
    announced,
    landed,
    change,
    replace,
    forget,
    load,
    pasted,
    tidy,
    undo,
  };
}
