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
  const [link, setLink] = useState('');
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
    setLink(`${location.origin}${location.pathname}${SHARE_PREFIX}${code}`);
    dialog.current?.showModal();
  };

  const tooLong = link.length > MAX_LINK;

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
                className="fixed top-3 left-1/2 z-50 w-[min(27rem,calc(100vw-1.5rem))] -translate-x-1/2 overflow-hidden border border-scribe-strong bg-anvil"
              >
                {/* The billet, struck once as the notice lands, then used up as its time runs
                    out. A broken link is a crack in the bar. It is full while the timer is
                    stopped, because the timer then starts over. */}
                <div aria-hidden="true" className="ud-strike h-1.5">
                  <div
                    className={`h-full ${notice.kind === 'loaded' ? 'ud-billet' : 'bg-fault'} ${running ? 'ud-drain' : ''}`}
                    style={{ animationDuration: `${lasts}ms` }}
                  />
                </div>
                <div className="ud-scale flex items-center gap-3 py-2.5 pr-2 pl-3">
                  <span
                    className={`grid size-9 shrink-0 place-items-center border ${
                      notice.kind === 'loaded' ? 'border-cherry text-cherry' : 'border-fault text-fault'
                    }`}
                  >
                    <Icon name={notice.kind === 'loaded' ? 'check-shield' : 'x'} size={18} strokeWidth={2} />
                  </span>
                  <p className="ud-struck min-w-0 flex-1 text-lg text-chalk">
                    {notice.kind === 'loaded' ? s.loaded : s.broken}
                  </p>
                  <Button
                    icon="x"
                    variant="ghost"
                    aria-label={s.close}
                    title={s.close}
                    onClick={() => setNotice(null)}
                  />
                </div>
                {hadWork && (
                  <div className="flex justify-end border-t border-scribe bg-bench px-3 py-2">
                    <Button
                      variant="primary"
                      onClick={() => {
                        if (notice.kind === 'loaded') onLoad(notice.previous);
                        setNotice(null);
                      }}
                    >
                      {s.restore}
                    </Button>
                  </div>
                )}
              </div>
            )}
          </>,
          document.body,
        )}
    </>
  );
}
