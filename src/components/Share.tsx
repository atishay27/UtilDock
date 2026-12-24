import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { Button, CopyButton, Status } from './ui';
import { decodeShare, encodeShare, LONG_LINK, MAX_LINK, SHARE_PREFIX, type SharedDocument } from '../lib/share';
import type { IslandStrings } from '../lib/i18n/ui/en';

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

  const latest = useRef({ current, onLoad });
  latest.current = { current, onLoad };

  useEffect(() => setMounted(true), []);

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

  const create = async () => {
    const code = await encodeShare(current);
    setLink(`${location.origin}${location.pathname}${SHARE_PREFIX}${code}`);
    dialog.current?.showModal();
  };

  const tooLong = link.length > MAX_LINK;
  const hadWork = notice?.kind === 'loaded' && Boolean(notice.previous.a.trim() || notice.previous.b?.trim());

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
                className="fixed top-3 left-1/2 z-50 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-wrap items-center gap-3 border border-scribe-strong bg-bench px-3 py-2"
              >
                <Status tone={notice.kind === 'loaded' ? 'ok' : 'error'}>
                  {notice.kind === 'loaded' ? s.loaded : s.broken}
                </Status>
                {hadWork && (
                  <Button
                    onClick={() => {
                      if (notice.kind === 'loaded') onLoad(notice.previous);
                      setNotice(null);
                    }}
                  >
                    {s.restore}
                  </Button>
                )}
                <Button icon="x" aria-label={s.close} title={s.close} onClick={() => setNotice(null)} />
              </div>
            )}
          </>,
          document.body,
        )}
    </>
  );
}
