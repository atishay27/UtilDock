import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { Icon } from './Icon';
import { Button, CopyButton, Status } from './ui';
import { decodeShare, encodeShare, LONG_LINK, MAX_LINK, SHARE_PREFIX, type SharedDocument } from '../lib/share';
import type { IslandStrings } from '../lib/i18n/ui/en';

const NOTICE_TIME = 6_000;
const RESTORE_TIME = 20_000;

type Notice = { kind: 'loaded'; previous: SharedDocument } | { kind: 'broken' } | null;

/**
 * The share button, and the receiving end of a share link.
 *
 * Opening a link replaces what is in the editors, which were restored from the
 * visitor's last session — so what was there is held, and offered back.
 */
export function Share({
  current,
  onLoad,
  ready,
  strings,
}: {
  current: SharedDocument;
  onLoad: (document: SharedDocument) => void;
  /** The tool has restored its saved input, so it is safe to replace it. */
  ready: boolean;
  strings: IslandStrings;
}) {
  const s = strings.share;
  const c = strings.common;
  const dialog = useRef<HTMLDialogElement>(null);
  /** Null for a document too large for a link. */
  const [link, setLink] = useState<string | null>('');
  const [notice, setNotice] = useState<Notice>(null);
  const [mounted, setMounted] = useState(false);
  /* The pointer or keyboard focus is on the notice, so it is being read. */
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(true);

  const latest = useRef({ current, onLoad });
  latest.current = { current, onLoad };

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const update = () => setVisible(document.visibilityState === 'visible');
    update();
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const holder = window as { utildockShare?: string };
    const code = holder.utildockShare;
    if (!code) return;
    delete holder.utildockShare;
    void decodeShare(code).then((shared) => {
      if (!shared) return setNotice({ kind: 'broken' });
      const previous = latest.current.current;
      latest.current.onLoad(shared);
      setNotice({ kind: 'loaded', previous });
    });
  }, [ready]);

  const hadWork = notice?.kind === 'loaded' && Boolean(notice.previous.a.trim() || notice.previous.b?.trim());

  /* The notice leaves by itself. It stays longer when it is the only way back to
     what the link replaced, and the time counts only while the tab can be seen:
     a link opened in the background must not use up that offer. */
  const running = Boolean(notice) && visible && !hovered && !focused;
  const lasts = hadWork ? RESTORE_TIME : NOTICE_TIME;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setNotice(null), lasts);
    return () => clearTimeout(timer);
  }, [notice, running, lasts]);

  const create = async () => {
    const code = await encodeShare(current);
    setLink(code && `${location.origin}${location.pathname}${SHARE_PREFIX}${code}`);
    dialog.current?.showModal();
  };

  const tooLong = link === null || link.length > MAX_LINK;

  return (
    <>
      <Button icon="copy" onClick={() => void create()} disabled={!current.a.trim()} title={s.buttonTitle}>
        {s.button}
      </Button>
      {mounted &&
        createPortal(
          <>
            <dialog
              ref={dialog}
              aria-label={s.title}
              className="m-auto w-[min(36rem,calc(100vw-2rem))] border border-scribe-strong bg-bench p-4 text-chalk backdrop:bg-ground/80"
            >
              <h2 className="ud-legend">{s.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-temper">{s.warning}</p>
              {tooLong ? (
                <p className="mt-3">
                  <Status tone="error">{s.tooLarge}</Status>
                </p>
              ) : (
                <>
                  <input
                    readOnly
                    value={link}
                    aria-label={s.title}
                    onFocus={(event) => event.target.select()}
                    className="mt-3 w-full border border-scribe-strong bg-anvil px-2 py-1.5 font-mono text-xs"
                  />
                  {link.length > LONG_LINK && (
                    <p className="mt-2">
                      <Status tone="warn">{s.long}</Status>
                    </p>
                  )}
                </>
              )}
              <div className="mt-4 flex justify-end gap-1.5">
                {/* Inside the dialog, because the clipboard fallback cannot focus outside a modal. */}
                {!tooLong && <CopyButton text={link} label={c.copy} copiedLabel={c.copied} title={c.copyTitle} />}
                <Button onClick={() => dialog.current?.close()}>{s.close}</Button>
              </div>
            </dialog>
            {notice && (
              <div
                role="status"
                onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(true)}
                onPointerLeave={() => setHovered(false)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                className="fixed top-3 left-1/2 z-50 w-[min(27rem,calc(100vw-1.5rem))] -translate-x-1/2 overflow-hidden border border-t-0 border-scribe-strong bg-anvil"
              >
                {/* The billet, struck once as the notice lands, then used up as its time runs
                    out, leaving an empty track. A broken link is a crack in the bar. It is full
                    while the timer is stopped, because the timer then starts over. */}
                <div aria-hidden="true" className="ud-strike h-1.5 bg-scribe">
                  <div
                    className={`h-full ${notice.kind === 'loaded' ? 'ud-billet' : 'bg-fault'} ${running ? 'ud-drain' : ''}`}
                    style={{ animationDuration: `${lasts}ms` }}
                  />
                </div>
                {/* One block, so that nothing below the bar competes with it: the way back
                    is a line of text under the message, not a second orange slab. */}
                <div className="ud-scale grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3 py-1.5 pr-1.5 pl-3.5">
                  <Icon
                    name={notice.kind === 'loaded' ? 'check-shield' : 'x'}
                    size={20}
                    strokeWidth={2}
                    className={`mt-3 shrink-0 ${notice.kind === 'loaded' ? 'text-cherry' : 'text-fault'}`}
                  />
                  {/* 11px above and below a 22px line: one line is as tall as the close
                      button, and the icon stays level with the first of several. */}
                  <p className="ud-struck min-w-0 py-[11px] text-lg leading-[22px] text-chalk">
                    {notice.kind === 'loaded' ? s.loaded : s.broken}
                  </p>
                  <div className="col-span-2 col-start-2 row-start-2">
                    {hadWork && (
                      <button
                        type="button"
                        onClick={() => {
                          if (notice.kind === 'loaded') onLoad(notice.previous);
                          setNotice(null);
                        }}
                        className="-mt-2 inline-flex min-h-11 max-w-full items-center text-left text-sm text-temper underline decoration-scribe-strong underline-offset-4 transition-colors hover:text-cherry hover:decoration-cherry"
                      >
                        {s.restore}
                      </button>
                    )}
                  </div>
                  <Button
                    icon="x"
                    variant="ghost"
                    aria-label={s.close}
                    title={s.close}
                    onClick={() => setNotice(null)}
                    className="col-start-3 row-start-1 size-11 justify-center"
                  />
                </div>
              </div>
            )}
          </>,
          document.body,
        )}
    </>
  );
}
