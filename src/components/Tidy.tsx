import { useRef } from 'react';

import { Icon } from './Icon';
import { Toggle } from './ui';
import type { Tidy } from '../lib/useTidy';
import { errorText } from '../lib/json/notice';
import { fill } from '../lib/i18n/format';
import type { IslandStrings } from '../lib/i18n/ui/en';

/** Longer than any double click, shorter than changing one's mind. */
const SECOND_CLICK_MS = 500;

/** Its own row on a phone, so the line beside it does not jump as the label changes. */
const PLACE = 'ml-auto flex basis-full flex-wrap items-center justify-end gap-x-4 sm:basis-auto';
const TARGET = 'min-h-6 pointer-coarse:min-h-11';

/**
 * Tidy and Undo tidy are one button whose label changes, so focus stays on it.
 * That puts Undo under the second click of a double click, which is ignored.
 */
export function TidyButton({
  tidied,
  already,
  onTidy,
  onUndo,
  name,
  title,
  undoTitle,
  strings,
}: {
  /** The text is what Tidy produced, so this undoes it. */
  tidied: boolean;
  already: boolean;
  onTidy: () => void;
  onUndo: () => void;
  /** Which editor, where a page has more than one. */
  name?: string;
  title: string;
  undoTitle: string;
  strings: IslandStrings;
}) {
  const c = strings.common;
  return (
    <button
      type="button"
      onClick={(event) => {
        if (event.detail > 1) return;
        if (tidied) onUndo();
        else onTidy();
      }}
      // A held Enter clicks again and again.
      onKeyDown={(event) => event.repeat && event.key === 'Enter' && event.preventDefault()}
      title={tidied ? undoTitle : title}
      className={`inline-flex items-center gap-1.5 text-left text-chalk transition-colors hover:text-cherry ${TARGET}`}
    >
      <Icon
        name={already ? 'check' : 'braces'}
        size={14}
        strokeWidth={2}
        className={`shrink-0 ${already ? 'text-sound' : ''}`}
      />
      <span>
        {already ? c.alreadyTidy : tidied ? c.undoTidy : c.tidy}
        {name && <span className="sr-only">, {name}</span>}
      </span>
    </button>
  );
}

/** The control at the end of an editor's footer. It shows only what can be done now. */
export function TidyControl({
  tidy,
  auto,
  onAuto,
  showSwitch = true,
  name,
  titles,
  strings,
}: {
  tidy: Tidy;
  auto: boolean;
  onAuto: (auto: boolean) => void;
  /** False on the second of two empty editors that share one switch. */
  showSwitch?: boolean;
  name?: string;
  /** For a page whose Tidy does more than change the layout. */
  titles?: { tidy: string; auto: string };
  strings: IslandStrings;
}) {
  const c = strings.common;
  const { status, announced } = tidy;
  const pressed = useRef(0);

  return (
    <span className={PLACE}>
      {/* After an undo the switch appears where the button was, and the second
          click of a double click would land on it. */}
      {showSwitch && (status === 'empty' || status === 'restored') && (
        <span
          onClickCapture={(event) => {
            if (Date.now() - pressed.current < SECOND_CLICK_MS) event.preventDefault();
          }}
        >
          <Toggle
            checked={auto}
            onChange={onAuto}
            title={titles?.auto ?? c.tidyOnPasteTitle}
            className={`text-chalk ${TARGET}`}
          >
            <span className="whitespace-normal">
              {c.tidyOnPaste}
              {name && <span className="sr-only">, {name}</span>}
            </span>
          </Toggle>
        </span>
      )}
      {status !== 'empty' && (
        <TidyButton
          tidied={status === 'tidied'}
          already={tidy.already}
          onTidy={() => {
            pressed.current = Date.now();
            void tidy.tidy();
          }}
          onUndo={() => {
            pressed.current = Date.now();
            tidy.undo();
          }}
          name={name}
          title={titles?.tidy ?? c.tidyTitle}
          undoTitle={c.undoTidyTitle}
          strings={strings}
        />
      )}
      {/* On the page before it has text, or a screen reader may not announce the first one. */}
      <span role="status" className="sr-only">
        {announced === 'tidied' && c.tidied}
        {announced === 'restored' && c.tidyRestored}
        {announced === 'already' && c.alreadyTidy}
        {announced === 'failed' && tidy.error && fill(c.notTidied, { reason: errorText(c, tidy.error) })}
      </span>
    </span>
  );
}
