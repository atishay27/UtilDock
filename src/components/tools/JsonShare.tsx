import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ReactCodeMirrorRef } from '@uiw/react-codemirror';

import { Icon } from '../Icon';
import { JsonEditor, type Marker } from '../JsonEditor';
import { TidyControl } from '../Tidy';
import { Button, CopyButton, FileButton, Panel, Select, Status, Toggle } from '../ui';
import { downloadText, useDebounced, useFileDrop, usePersistentState } from '../../lib/hooks';
import { useJsonWorker } from '../../lib/useJsonWorker';
import { useTidy } from '../../lib/useTidy';
import {
  canEncrypt,
  encodePlain,
  encodeProtected,
  openPlain,
  openProtected,
  readLink,
  type Opened,
  type SharedLink,
} from '../../lib/jsonShare';
import { normalizePassphrase, rateStrength } from '../../lib/passphrase';
import { LONG_LINK, MAX_LINK, SHARE_PREFIX } from '../../lib/share';
import { errorText, looseNotice } from '../../lib/json/notice';
import { SAMPLE_DOCUMENT } from '../../lib/json/samples';
import { formatBytes, positionToOffset } from '../../lib/json/types';
import type { ValidationResult } from '../../lib/json/validate';
import { fill, plural } from '../../lib/i18n/format';
import type { IslandStrings } from '../../lib/i18n/ui/en';

/**
 * The link this tab is reading, exactly as it arrived. A protected one stays encrypted.
 * The inline script in BaseLayout.astro writes it, under the same name.
 */
const RECEIVED = 'utildock:json-share:received';

const HOUR = 3_600_000;
/** Fixed lengths, so a day is 24 hours even when the clocks change. */
const EXPIRIES = { never: null, '1h': HOUR, '1d': 24 * HOUR, '7d': 168 * HOUR, '30d': 720 * HOUR };
type Expiry = keyof typeof EXPIRIES;

const STRENGTH_TONES = { poor: 'error', medium: 'warn', strong: 'ok' } as const;

const LAYOUT = 'lg:h-[calc(100vh-19rem)] lg:min-h-[560px]';
const NOTE = 'text-sm leading-relaxed text-temper';

interface Props {
  lang: string;
  strings: IslandStrings;
}

/** A sentence with its `{date}` filled in, set as a figure. */
function Dated({ text, lang, time }: { text: string; lang: string; time: number }) {
  const [before, after] = text.split('{date}');
  return (
    <>
      {before}
      <span className="ud-force text-xs tracking-normal normal-case">
        {new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeStyle: 'medium' }).format(time)}
      </span>
      {after}
    </>
  );
}

/** The link that opened this page, or the one this tab was already reading. */
function takeReceived(): string | null {
  const holder = window as { utildockShare?: string };
  const arrived = holder.utildockShare;
  delete holder.utildockShare;
  if (arrived !== undefined) return arrived;
  try {
    return sessionStorage.getItem(RECEIVED);
  } catch {
    return null; // storage blocked, so nothing was stored
  }
}

function forgetReceived() {
  try {
    sessionStorage.removeItem(RECEIVED);
  } catch {
    /* storage blocked, so nothing was stored */
  }
}

/**
 * Makes a link, or reads one. The two never share state: a received document must
 * not reach the draft, which is saved in this browser.
 *
 * `strings` is a prop, never an import: see JsonFormatter.
 */
export default function JsonShare({ lang, strings }: Props) {
  const [received, setReceived] = useState<string | null>(null);
  const [secure, setSecure] = useState(true);
  const top = useRef<HTMLDivElement>(null);
  /* Here and not in Maker, which is taken away at once when a link was received. Its
     worker would go with it, perhaps before the script had loaded for offline use. */
  const run = useJsonWorker();

  // Before the first paint, so a received link does not flash the maker.
  useLayoutEffect(() => {
    setSecure(canEncrypt());
    setReceived(takeReceived());
  }, []);

  const startOver = () => {
    forgetReceived();
    setReceived(null);
    // The button that was pressed is gone, and focus would go with it.
    top.current?.focus();
  };

  return (
    <div ref={top} tabIndex={-1}>
      {received === null ? (
        <Maker lang={lang} strings={strings} secure={secure} run={run} />
      ) : (
        <Reader
          lang={lang}
          strings={strings}
          secure={secure}
          code={received}
          onStartOver={startOver}
        />
      )}
    </div>
  );
}

/* ---------------------------------------------------------- making a link --- */

function Maker({
  lang,
  strings,
  secure,
  run,
}: Props & { secure: boolean; run: ReturnType<typeof useJsonWorker> }) {
  const s = strings.jsonShare;
  const c = strings.common;
  const [input, setInput] = usePersistentState('utildock:json-share:input', '');
  const [autoTidy, setAutoTidy] = usePersistentState('utildock:json-share:autotidy', true);
  const [wantsLock, setWantsLock] = usePersistentState('utildock:json-share:protect', false);
  const [passphrase, setPassphrase] = useState('');
  const [expiry, setExpiry] = useState<Expiry>('never');

  /* --- the document --- */

  const editor = useRef<ReactCodeMirrorRef>(null);
  const tidy = useTidy({
    text: input,
    setText: setInput,
    view: () => editor.current?.view,
    run,
    lane: 'draft',
    auto: autoTidy,
    options: { indent: '2' },
  });

  const debouncedInput = useDebounced(input, 180);
  const [checked, setChecked] = useState<{ input: string; result: ValidationResult } | null>(null);

  useEffect(() => {
    if (!debouncedInput.trim()) return setChecked(null);
    void run({ op: 'validate', text: debouncedInput }).then(({ result }) =>
      setChecked({ input: debouncedInput, result }),
    );
  }, [debouncedInput, run]);

  const { isOver, dropHandlers } = useFileDrop(tidy.load);

  const isEmpty = !input.trim();
  const result = checked?.input === input ? checked.result : null;
  const error = result && !result.syntax.ok ? result.syntax.error : null;
  const problem = error ? errorText(c, error) : '';

  const markers: Marker[] = useMemo(() => {
    if (!error || error.fault) return [];
    // The editor holds every line end as one character.
    const text = input.replace(/\r\n?/g, '\n');
    const at = Math.max(0, Math.min(positionToOffset(text, error.line, error.column), text.length - 1));
    return [{ from: at, to: at + 1, message: problem, severity: 'warning' }];
  }, [error, input, problem]);

  // A broken document can still be shared, so nothing here is worse than a warning.
  const verdict = (() => {
    if (isEmpty) return { tone: 'idle' as const, text: strings.formatter.idle };
    if (tidy.error) return { tone: 'warn' as const, text: errorText(c, tidy.error) };
    if (!result) return { tone: 'idle' as const, text: strings.validator.checking };
    if (error) return { tone: 'warn' as const, text: problem };
    const notice = looseNotice(lang, c, result.extras);
    if (notice) return { tone: 'warn' as const, text: notice };
    return { tone: 'ok' as const, text: c.validJson };
  })();

  /* --- the link --- */

  const locked = wantsLock && secure;
  /* What the link is made of. Any change makes a new object, and a link made for
     an older one is not shown again. */
  const job = useMemo(() => ({ input, locked, passphrase, expiry }), [input, locked, passphrase, expiry]);
  const [made, setMade] = useState<{
    job: typeof job;
    done: boolean;
    link: string | null;
    expires: number | null;
  } | null>(null);
  const [landed, setLanded] = useState(0);

  const current = made?.job === job ? made : null;
  const busy = Boolean(current && !current.done);
  const strength = useMemo(() => rateStrength(passphrase), [passphrase]);

  const create = async () => {
    if (busy) return;
    const length = locked ? EXPIRIES[expiry] : null;
    const expires = length && Date.now() + length;
    const pending = { job, done: false, link: null, expires };
    setMade(pending);
    try {
      const code = locked
        ? await encodeProtected(input, passphrase, expires)
        : await encodePlain(input);
      const link = code && `${location.origin}${location.pathname}${SHARE_PREFIX}${code}`;
      const fits = link !== null && link.length <= MAX_LINK;
      setMade((now) => (now === pending ? { ...pending, done: true, link: fits ? link : null } : now));
      if (fits) setLanded((count) => count + 1);
    } catch (cause) {
      setMade((now) => (now === pending ? null : now));
      throw cause;
    }
  };

  return (
    <div className={`grid gap-4 ${LAYOUT} lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]`}>
      <Panel
        title={strings.formatter.inputTitle}
        highlighted={isOver}
        dropHandlers={dropHandlers}
        dropLabel={c.dropHere}
        strikeKey={tidy.landed}
        className="min-h-[300px]"
        actions={
          <>
            <FileButton onText={tidy.load} label={c.load} title={c.loadTitle} />
            <Button icon="sparkle" onClick={() => tidy.change(SAMPLE_DOCUMENT)} title={c.sampleTitle}>
              {c.sample}
            </Button>
            <Button icon="trash" variant="danger" onClick={() => tidy.replace('')} disabled={!input}>
              {c.clear}
            </Button>
          </>
        }
        footer={
          <>
            <span>{formatBytes(new Blob([input]).size)}</span>
            <Status tone={verdict.tone}>{verdict.text}</Status>
            <TidyControl tidy={tidy} auto={autoTidy} onAuto={setAutoTidy} strings={strings} />
          </>
        }
      >
        <JsonEditor
          label={strings.formatter.inputLabel}
          value={input}
          onChange={tidy.change}
          onWholePaste={tidy.pasted}
          editorRef={editor}
          markers={markers}
          placeholder={strings.formatter.placeholder}
        />
      </Panel>

      <Panel title={s.linkTitle} strikeKey={landed}>
        <div className="flex h-full flex-col gap-4 overflow-auto p-4">
          <div>
            <Toggle checked={locked} onChange={setWantsLock} disabled={!secure} className="min-w-0">
              <span className="whitespace-normal">{s.protect}</span>
            </Toggle>
            {!secure && <p className={`mt-2 ${NOTE}`}>{s.insecure}</p>}
            <p className={`mt-2 ${NOTE}`}>{locked ? s.keepApart : s.readable}</p>
          </div>

          {locked && (
            <>
              <div>
                <PassphraseField value={passphrase} onChange={setPassphrase} strings={strings} />
                {/* Every live region here is on the page before it has text, or a screen
                    reader may not announce the first one. */}
                <p role="status" className="ud-legend mt-2 empty:mt-0">
                  {strength && (
                    <Status tone={STRENGTH_TONES[strength]}>
                      {fill(s.strength, { rating: s.ratings[strength] })}
                    </Status>
                  )}
                </p>
              </div>

              <div>
                <Select
                  label={s.expires}
                  value={expiry}
                  onChange={(event) => setExpiry(event.target.value as Expiry)}
                >
                  {(Object.keys(EXPIRIES) as Expiry[]).map((key) => (
                    <option key={key} value={key}>
                      {s.expiries[key]}
                    </option>
                  ))}
                </Select>
                {expiry !== 'never' && <p className={`mt-2 ${NOTE}`}>{s.expiryNote}</p>}
              </div>
            </>
          )}

          {/* `aria-disabled` while it works: a disabled button would drop the focus. */}
          <Button
            icon="link"
            variant="primary"
            onClick={() => void create()}
            disabled={isEmpty || (locked && !strength)}
            aria-disabled={busy}
            className="justify-center self-start aria-disabled:cursor-not-allowed aria-disabled:opacity-35"
          >
            {busy ? s.creating : s.create}
          </Button>

          {/* While empty, it takes back the gap above it. */}
          <div role="status" className="empty:-mt-4">
            {current?.done &&
              (current.link === null ? (
                <Status tone="error">
                  <span className="text-sm">{s.tooLarge}</span>
                </Status>
              ) : (
                <div className="border-t border-scribe pt-4">
                  <div className="ud-legend flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                    <span className="text-chalk">{strings.share.title}</span>
                    <span className="ud-force text-xs tracking-normal normal-case">
                      {plural(lang, s.length, current.link.length, {
                        count: current.link.length.toLocaleString(lang),
                      })}
                    </span>
                  </div>
                  <div className="mt-2 flex gap-1.5">
                    <input
                      readOnly
                      value={current.link}
                      aria-label={strings.share.title}
                      onFocus={(event) => event.target.select()}
                      className="ud-force min-w-0 flex-1 border border-scribe-strong bg-anvil px-2 py-1.5 text-xs text-chalk"
                    />
                    <CopyButton
                      text={current.link}
                      label={c.copy}
                      copiedLabel={c.copied}
                      title={c.copyTitle}
                    />
                  </div>
                  <ul className="mt-3 space-y-1.5 text-sm">
                    {current.job.locked && (
                      <li>
                        <Status tone="ok">{s.protected}</Status>
                      </li>
                    )}
                    {current.expires !== null && (
                      <li className="text-temper">
                        <Dated text={s.expiresAt} lang={lang} time={current.expires} />
                      </li>
                    )}
                    {current.link.length > LONG_LINK && (
                      <li>
                        <Status tone="warn">{strings.share.long}</Status>
                      </li>
                    )}
                  </ul>
                </div>
              ))}
          </div>
        </div>
      </Panel>
    </div>
  );
}

/* --------------------------------------------------------- reading a link --- */

type View = { kind: 'loading' } | { kind: 'locked' } | Exclude<Opened, { kind: 'wrong' }>;

function Reader({
  lang,
  strings,
  secure,
  code,
  onStartOver,
}: Props & { secure: boolean; code: string; onStartOver: () => void }) {
  const s = strings.jsonShare;
  const c = strings.common;
  const body = useRef<HTMLDivElement>(null);
  const link = useMemo(() => readLink(code), [code]);
  const [view, setView] = useState<View>(() =>
    !link ? { kind: 'damaged' } : link.kind === 'plain' ? { kind: 'loading' } : { kind: 'locked' },
  );

  useEffect(() => {
    if (link?.kind !== 'plain') return;
    void openPlain(link).then((text) =>
      setView(text === null ? { kind: 'damaged' } : { kind: 'open', text, expires: null }),
    );
  }, [link]);

  const onUnlocked = (opened: Exclude<Opened, { kind: 'wrong' }>) => {
    if (opened.kind === 'expired') forgetReceived();
    setView(opened);
    // The form is gone, and focus would go with it.
    body.current?.focus();
  };

  const text = view.kind === 'open' ? view.text : '';

  return (
    <div className={`grid ${LAYOUT}`}>
      <Panel
        title={s.sharedTitle}
        className="min-h-[420px]"
        actions={
          <>
            {view.kind === 'open' && (
              <>
                <CopyButton text={text} label={c.copy} copiedLabel={c.copied} title={c.copyTitle} />
                <Button icon="download" onClick={() => downloadText(text, s.file)}>
                  {c.download}
                </Button>
              </>
            )}
            <Button onClick={onStartOver}>{s.makeNew}</Button>
          </>
        }
        footer={
          view.kind === 'open' && (
            <>
              <span>{formatBytes(new Blob([text]).size)}</span>
              {view.expires !== null && (
                <span>
                  <Dated text={s.expiresAt} lang={lang} time={view.expires} />
                </span>
              )}
            </>
          )
        }
      >
        <div
          ref={body}
          tabIndex={-1}
          role="group"
          aria-label={s.sharedTitle}
          className="h-full -outline-offset-2"
        >
          {view.kind === 'open' && <JsonEditor label={s.sharedTitle} value={text} readOnly />}
          {view.kind === 'locked' && secure && (
            <LockedForm link={link!} strings={strings} onUnlocked={onUnlocked} />
          )}
          <div role="alert" className="h-full empty:h-0">
            {view.kind === 'locked' && !secure && <Message icon="lock">{s.insecure}</Message>}
            {view.kind === 'expired' && (
              <Message icon="lock">
                <Dated text={s.expired} lang={lang} time={view.expires} />
              </Message>
            )}
            {view.kind === 'damaged' && <Message icon="x">{s.damaged}</Message>}
          </div>
        </div>
      </Panel>
    </div>
  );
}

/** Why a link cannot be shown. */
function Message({ icon, children }: { icon: 'lock' | 'x'; children: React.ReactNode }) {
  return (
    <div className="grid h-full min-h-[240px] place-items-center p-6">
      <div className="max-w-sm text-center">
        <span className="mx-auto grid size-11 place-items-center border border-fault/40 bg-fault/10 text-fault">
          <Icon name={icon} size={20} />
        </span>
        <p className="mt-3 text-sm leading-relaxed text-chalk">{children}</p>
      </div>
    </div>
  );
}

function LockedForm({
  link,
  strings,
  onUnlocked,
}: {
  link: SharedLink;
  strings: IslandStrings;
  onUnlocked: (opened: Exclude<Opened, { kind: 'wrong' }>) => void;
}) {
  const s = strings.jsonShare;
  const field = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const [passphrase, setPassphrase] = useState('');
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState(false);

  useEffect(() => field.current?.focus(), []);

  const open = async () => {
    if (busy || !normalizePassphrase(passphrase)) return;
    setBusy(true);
    setWrong(false);
    try {
      const opened = await openProtected(link, passphrase);
      if (opened.kind !== 'wrong') return onUnlocked(opened);
      setWrong(true);
      field.current?.focus();
    } finally {
      setBusy(false);
    }
  };

  return (
    /* The browser itself never submits this: the CSP has `form-action 'none'`. */
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void open();
      }}
      className="grid h-full min-h-[240px] grid-cols-1 place-items-center overflow-auto p-6"
    >
      <div className="w-full max-w-sm">
        <span className="grid size-11 place-items-center border border-scribe bg-anvil-lit text-faint">
          <Icon name="lock" size={20} />
        </span>
        <p className={`mt-3 mb-4 ${NOTE}`}>{s.locked}</p>
        <PassphraseField
          value={passphrase}
          onChange={(value) => {
            setPassphrase(value);
            setWrong(false);
          }}
          strings={strings}
          field={field}
          readOnly={busy}
          errorId={wrong ? errorId : undefined}
        />
        <p id={errorId} role="alert" className="mt-2 text-sm empty:mt-0">
          {wrong && <Status tone="error">{s.wrong}</Status>}
        </p>
        <Button
          type="submit"
          variant="primary"
          disabled={!normalizePassphrase(passphrase)}
          aria-disabled={busy}
          className="mt-4 aria-disabled:cursor-not-allowed aria-disabled:opacity-35"
        >
          {busy ? s.opening : s.open}
        </Button>
      </div>
    </form>
  );
}

/* -------------------------------------------------------- the passphrase --- */

function PassphraseField({
  value,
  onChange,
  strings,
  field,
  readOnly,
  errorId,
}: {
  value: string;
  onChange: (value: string) => void;
  strings: IslandStrings;
  field?: React.Ref<HTMLInputElement>;
  readOnly?: boolean;
  /** Set while the passphrase in the field is known to be wrong. */
  errorId?: string;
}) {
  const s = strings.jsonShare;
  const id = useId();
  const [shown, setShown] = useState(false);

  return (
    <>
      <label id={`${id}-label`} htmlFor={id} className="ud-legend block">
        {s.passphrase}
      </label>
      <div className="mt-1.5 flex gap-1.5">
        {/* No spell check: some browsers send what is checked to a server. */}
        <input
          ref={field}
          id={id}
          type={shown ? 'text' : 'password'}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          readOnly={readOnly}
          aria-invalid={Boolean(errorId)}
          aria-describedby={errorId}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          className="min-w-0 flex-1 border border-scribe-strong bg-anvil px-2 py-1.5 font-mono text-[0.8125rem] text-chalk transition-colors hover:border-cherry"
        />
        <Button onClick={() => setShown(!shown)} aria-describedby={`${id}-label`}>
          {shown ? s.hide : s.show}
        </Button>
      </div>
    </>
  );
}
