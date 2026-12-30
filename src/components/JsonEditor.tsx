import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CodeMirror, { type ReactCodeMirrorRef } from '@uiw/react-codemirror';
import { lintGutter } from '@codemirror/lint';
import { EditorView } from '@codemirror/view';

import { DocSync, onWholePaste, replayMarkers } from '../lib/editorDoc';
import { editorHighlighting, editorTheme } from '../lib/editorTheme';
import { jsonc } from '../lib/jsoncLanguage';

/** Stable identity so an editor without markers doesn't rebuild its extensions. */
const NO_MARKERS: Marker[] = [];

export interface Marker {
  /** Character offsets into the document. */
  from: number;
  to: number;
  message: string;
  severity?: 'error' | 'warning' | 'info';
}

interface JsonEditorProps {
  value: string;
  onChange?: (value: string) => void;
  /** A paste that replaced everything there was. Called as well as `onChange`. */
  onWholePaste?: (value: string) => void;
  markers?: Marker[];
  placeholder?: string;
  readOnly?: boolean;
  wrap?: boolean;
  /** `plain` is for text that is not JSON, such as CSV: no colours, folding or bracket pairing. */
  language?: 'json' | 'plain';
  /** Accessible name — every editor on a page needs a distinct one. */
  label: string;
  className?: string;
  editorRef?: React.Ref<ReactCodeMirrorRef>;
}

export function JsonEditor({
  value,
  onChange,
  onWholePaste: onPaste,
  markers = NO_MARKERS,
  placeholder = '',
  readOnly = false,
  wrap = false,
  language = 'json',
  label,
  className = '',
  editorRef,
}: JsonEditorProps) {
  const isJson = language === 'json';

  /* The text is written into the editor here and not by the wrapper, which would
     let a late render overwrite what was typed after it. So the wrapper is given
     the first text and never another. */
  const [initial] = useState(value);
  const [view, setView] = useState<EditorView | null>(null);
  const sync = useRef(new DocSync()).current;
  useEffect(() => {
    if (view) sync.receive(view, value);
  }, [view, value, sync]);

  // A new function would make the editor rebuild all of its extensions.
  const latest = useRef({ onChange, onPaste });
  latest.current = { onChange, onPaste };
  const report = useCallback(
    (text: string) => {
      sync.report(text);
      latest.current.onChange?.(text);
    },
    [sync],
  );

  const extensions = useMemo(() => {
    const list = [
      ...(isJson ? [jsonc()] : []),
      editorTheme,
      editorHighlighting,
      lintGutter(),
      replayMarkers(markers),
      EditorView.contentAttributes.of({ 'aria-label': label }),
      onWholePaste((text) => latest.current.onPaste?.(text)),
    ];
    if (wrap) list.push(EditorView.lineWrapping);
    return list;
  }, [markers, wrap, label, isJson]);

  return (
    <CodeMirror
      ref={editorRef}
      value={initial}
      onChange={report}
      onCreateEditor={setView}
      readOnly={readOnly}
      placeholder={placeholder}
      extensions={extensions}
      // "none" stops @uiw from injecting its own light theme, which would
      // otherwise paint a white editor background under our token-based theme.
      theme="none"
      className={`ud-editor h-full ${className}`}
      basicSetup={{
        lineNumbers: true,
        foldGutter: isJson,
        highlightActiveLine: !readOnly,
        highlightActiveLineGutter: !readOnly,
        bracketMatching: isJson,
        closeBrackets: isJson && !readOnly,
        autocompletion: false,
        highlightSelectionMatches: false,
        searchKeymap: true,
      }}
    />
  );
}
