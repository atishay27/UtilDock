import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import type { ReactCodeMirrorRef } from '@uiw/react-codemirror';

import { Icon } from './Icon';
import { JsonEditor, type Marker } from './JsonEditor';
import { Button, CopyButton, FileButton, Panel, Status } from './ui';
import { useRawFileDrop } from '../lib/hooks';
import { editorOffsets, formatBytes, positionToOffset } from '../lib/json/types';
import type { Position } from '../lib/encode/types';
import { fill } from '../lib/i18n/format';
import type { IslandStrings } from '../lib/i18n/ui/en';

/**
 * Input and result side by side, for the encoding tools.
 *
 * Nothing here is persisted, and there is no share link: what people decode is
 * often a password or a token. The input lives in React state only.
 */

/** The longest text put in an editor. Longer input is held as a file and not shown. */
export const MAX_EDITOR = 200_000;
/** How much of a result is shown. Copy and Download always give all of it. */
const MAX_SHOWN = 100_000;

export type Source =
  | { kind: 'text'; text: string }
  | { kind: 'file'; blob: Blob; name: string };

const EMPTY: Source = { kind: 'text', text: '' };

export function useSource() {
  const [source, setSource] = useState<Source>(EMPTY);
  /* A file takes a moment to read. Whatever is done in that moment wins. */
  const latest = useRef(0);

  const set = useCallback((next: Source) => {
    latest.current++;
    setSource(next);
  }, []);

  const setText = useCallback((text: string) => set({ kind: 'text', text }), [set]);

  /** Keep a file as it is, down to the byte. */
  const hold = useCallback((blob: Blob, name: string) => set({ kind: 'file', blob, name }), [set]);

  /** Put a file in the editor if it is text and fits there, and hold it otherwise. */
  const open = useCallback(
    async (blob: Blob, name: string) => {
      hold(blob, name);
      if (blob.size > MAX_EDITOR) return;
      const mine = latest.current;
      const text = await blob.text().catch(() => '\0');
      if (latest.current === mine && !/[\0\ufffd]/.test(text)) {
        setText(text.replace(/\r\n?/g, '\n'));
      }
    },
    [hold, setText],
  );

  const clear = useCallback(() => set(EMPTY), [set]);
  const isEmpty = source.kind === 'text' && source.text === '';
  return { source, setText, hold, open, clear, isEmpty };
}

/** Cut a long text for display, never through the middle of a character. */
function shorten(text: string): string {
  if (text.length <= MAX_SHOWN) return text;
  const end = /[\ud800-\udbff]/.test(text[MAX_SHOWN - 1]!) ? MAX_SHOWN - 1 : MAX_SHOWN;
  return text.slice(0, end);
}

export function ConvertPanels({
  lang,
  strings,
  input,
  inputTitle,
  outputTitle,
  placeholder,
  sample,
  onFile,
  status,
  fault,
  inputSize,
  output,
  outputSize,
  settled,
  notes,
  binary,
  onDownload,
  editorKey,
}: {
  lang: string;
  strings: IslandStrings;
  input: ReturnType<typeof useSource>;
  inputTitle: string;
  outputTitle: string;
  placeholder: string;
  sample: string;
  onFile: (file: File) => void;
  status: { tone: 'ok' | 'error' | 'idle' | 'warn'; text: string };
  /** What went wrong, and where in the input when that is known. */
  fault: { text: string; at?: Position } | null;
  inputSize: number;
  output: string;
  outputSize: number;
  settled: boolean;
  notes: string[];
  /** Shown in place of the result when it is not text. */
  binary?: ReactNode;
  onDownload: (() => void) | null;
  editorKey: string;
}) {
  const s = strings.encode;
  const c = strings.common;
  const { source } = input;
  const { isOver, dropHandlers } = useRawFileDrop(onFile);
  const editor = useRef<ReactCodeMirrorRef>(null);

  /* A paste too long for the editor would stall it, so it is held instead, along
     with whatever was already there. */
  const onPasteCapture = (event: React.ClipboardEvent) => {
    const pasted = event.clipboardData.getData('text/plain');
    const view = editor.current?.view;
    if (!view || pasted.length <= MAX_EDITOR) return;
    event.preventDefault();
    event.stopPropagation();
    const { from, to } = view.state.selection.main;
    const { doc } = view.state;
    input.hold(
      new Blob([doc.sliceString(0, from), pasted, doc.sliceString(to)], { type: 'text/plain' }),
      s.pasted,
    );
  };

  const { text: faultText, at } = fault ?? {};
  const line = at?.line;
  const column = at?.column;
  const markers: Marker[] | undefined = useMemo(() => {
    if (source.kind !== 'text' || !faultText || line === undefined || column === undefined) {
      return undefined;
    }
    const { text } = source;
    const from = editorOffsets(text)(
      Math.max(0, Math.min(positionToOffset(text, line, column), text.length - 1)),
    );
    return [{ from, to: from + 1, message: faultText }];
  }, [source, faultText, line, column]);

  const shown = useMemo(() => shorten(output), [output]);
  const number = (value: number) => value.toLocaleString(lang);
  const remarks = [
    ...notes,
    ...(shown.length < output.length
      ? [fill(s.preview, { shown: number(shown.length), total: number(output.length) })]
      : []),
  ];

  return (
    <>
      <div className="grid gap-4 lg:h-[calc(100vh-24rem)] lg:min-h-[420px] lg:grid-cols-2 lg:grid-rows-[auto_minmax(0,1fr)_auto]">
        {/* gap-y-0: see JsonCsv. */}
        <Panel
          title={inputTitle}
          aligned
          highlighted={isOver}
          dropHandlers={dropHandlers}
          dropLabel={c.dropHere}
          className="min-h-[260px] lg:gap-y-0"
          actions={
            <>
              <FileButton onFile={onFile} label={c.load} title={c.loadTitle} accept="" />
              <Button icon="sparkle" onClick={() => input.setText(sample)} title={c.sampleTitle}>
                {c.sample}
              </Button>
              <Button icon="trash" variant="danger" onClick={input.clear} disabled={input.isEmpty}>
                {c.clear}
              </Button>
            </>
          }
          footer={
            <>
              <span>{formatBytes(inputSize)}</span>
              <Status tone={status.tone}>{status.text}</Status>
            </>
          }
        >
          {source.kind === 'text' ? (
            <div className="h-full" onPasteCapture={onPasteCapture}>
              <JsonEditor
                key={editorKey}
                editorRef={editor}
                language="plain"
                wrap
                label={inputTitle}
                value={source.text}
                onChange={input.setText}
                markers={markers}
                placeholder={placeholder}
              />
            </div>
          ) : (
            <Card>
              <p className="ud-force text-sm break-all text-chalk">{source.name}</p>
              <p className="ud-force mt-1 text-xs text-faint">{formatBytes(source.blob.size)}</p>
              <p className="mt-3 text-sm leading-relaxed text-temper">{s.held}</p>
            </Card>
          )}
        </Panel>

        <Panel
          title={outputTitle}
          aligned
          strikeKey={shown}
          className="min-h-[260px] lg:gap-y-0"
          footer={
            <>
              <span>{formatBytes(outputSize)}</span>
              <span className="ml-auto flex items-center gap-1.5">
                <CopyButton
                  text={output}
                  disabled={!settled}
                  label={c.copy}
                  copiedLabel={c.copied}
                  title={c.copyTitle}
                />
                <Button
                  icon="download"
                  onClick={() => onDownload?.()}
                  aria-label={c.download}
                  disabled={!onDownload || !settled}
                  title={c.download}
                />
              </span>
            </>
          }
        >
          <div className="flex h-full flex-col">
            {remarks.length > 0 && (
              <ul
                aria-label={strings.csv.notes}
                className="max-h-40 shrink-0 divide-y divide-scribe overflow-auto border-b border-scribe"
              >
                {remarks.map((remark) => (
                  <li key={remark} className="px-4 py-2 text-sm leading-relaxed break-words text-temper">
                    {remark}
                  </li>
                ))}
              </ul>
            )}
            <div className="min-h-0 flex-1">
              {binary ?? (
                /* Decoded text goes into an editor, which draws characters and
                   never markup, and marks the invisible ones. */
                <JsonEditor
                  key={editorKey}
                  language="plain"
                  wrap
                  label={outputTitle}
                  value={shown}
                  readOnly
                />
              )}
            </div>
          </div>
        </Panel>
      </div>

      <p className="ud-legend flex items-start gap-2 text-faint">
        <Icon name="lock" size={12} className="mt-0.5 shrink-0 text-sound" />
        {s.notSaved}
      </p>
    </>
  );
}

/** Something that is there and cannot be shown as text. */
export function Card({ children }: { children: ReactNode }) {
  return (
    <div className="grid h-full place-items-center overflow-auto p-6 text-center">
      <div className="max-w-sm">{children}</div>
    </div>
  );
}
