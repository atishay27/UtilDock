/**
 * Small, dependency-free helpers shared by the UI and the worker.
 *
 * The actual parser lives in ./parse, which pulls in a second JSON parser for
 * error positions; keeping these here means components can import them without
 * dragging that into the main-thread bundle.
 */

export interface JsonError {
  message: string;
  /** 0-based character offset into the source, when we could determine one. */
  offset: number | null;
  /** 1-based. */
  line: number;
  /** 1-based. */
  column: number;
  /** Not a mistake in the document: it is too large or too deeply nested to work on. */
  fault?: 'too-deep';
}

/** What a document holds that strict JSON does not allow. */
export interface Extras {
  comments: number;
  trailingCommas: number;
}

export interface JsonStats {
  keys: number;
  values: number;
  arrays: number;
  objects: number;
  depth: number;
}

/** Convert a character offset into a 1-based line/column pair. */
export function offsetToPosition(text: string, offset: number): { line: number; column: number } {
  const clamped = Math.max(0, Math.min(offset, text.length));
  let line = 1;
  let lineStart = 0;
  for (let i = 0; i < clamped; i++) {
    if (text.charCodeAt(i) === 10 /* \n */) {
      line++;
      lineStart = i + 1;
    }
  }
  return { line, column: clamped - lineStart + 1 };
}

/** Inverse of offsetToPosition, used to place editor markers. */
export function positionToOffset(text: string, line: number, column: number): number {
  let offset = 0;
  for (let current = 1; current < line; current++) {
    const next = text.indexOf('\n', offset);
    if (next === -1) return text.length;
    offset = next + 1;
  }
  return Math.min(offset + column - 1, text.length);
}

/**
 * Offsets in `text` as the editor counts them. CodeMirror holds a CRLF line end
 * as one character, so a marker drifts by one for every line above it.
 */
export function editorOffsets(text: string): (offset: number) => number {
  const ends: number[] = [];
  for (let at = text.indexOf('\r\n'); at !== -1; at = text.indexOf('\r\n', at + 2)) ends.push(at);
  return (offset) => {
    let low = 0;
    let high = ends.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (ends[middle]! < offset) low = middle + 1;
      else high = middle;
    }
    return offset - low;
  };
}

/** The editors hold every line end as one character, and so does what the formatter writes. */
export const toLineFeeds = (text: string) =>
  text.includes('\r') ? text.replace(/\r\n?/g, '\n') : text;

/** Human-readable size, used in the tool status bars. */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
