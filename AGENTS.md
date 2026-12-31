# UtilDock

"Your dock for developer utilities." A static site of small, ad-free developer tools that run
entirely in the browser. Deployed to Cloudflare Pages at https://utildock.dev.

## Development

The dev server daemonizes — start it in background mode:

```
astro dev --background
```

Manage it with `astro dev stop`, `astro dev status`, and `astro dev logs`.

```
npm run dev       # dev server
npm run build     # static build to dist/
npm run preview   # serve dist/
npm run check     # astro check (types + templates)
npm run fonts     # re-download the self-hosted faces + licence
npm run assets    # regenerate favicon and PWA icons
```

The share card is not drawn in a script — it is a real page at `/og` rendered by the site's own CSS
and fonts. To regenerate: `npm run build && npx astro preview --port 4500`, then screenshot
`http://localhost:4500/og/` at 1200x630 into `public/og-default.png`.

Tailwind only scans files that existed when the dev server started. **After adding a new
component file, restart the dev server** or its classes will silently not be generated.

## The rule that shapes everything

No user *document* leaves the browser, and nothing measures the visitor. There is no backend, no
analytics, no cookies, no third-party script and no web font fetch. `public/_headers` names this
origin and no other, so the browser blocks a script, image, font or `fetch` to anywhere else.

Keep it that way. **Do not add an origin to the CSP, and do not add analytics of any kind,
cookieless or first-party included.** Google Analytics was here behind a consent banner until
December 2026 and was removed so that this guarantee has no exception; PRODUCT.md records why. CSP
does not cover navigations or WebRTC, so no code may put document content in either. The one
deliberate way out is a share link the visitor makes and sends. `/privacy` describes all of this
precisely and goes stale dangerously: any change here changes that page in the same commit.

Two consequences worth knowing before changing a dependency:

- **No `eval`.** The CSP omits `'unsafe-eval'`, so any library that compiles code at runtime is
  unusable. This is why schema validation uses `@cfworker/json-schema` (an interpreter) rather
  than ajv (a code generator).
- **Anything new that phones home breaks the page**, loudly, in the console. That is intentional.

## Architecture

Astro 7 static output + React 19 islands + Tailwind 4 (CSS-first, no config file).

- `src/lib/tools.ts` — **the registry, and the single source of truth.** It drives the homepage
  grid, header nav, footer, related-tools rail and per-page JSON-LD. Adding a tool means: one
  entry here, one page under `src/pages/`, one component under `src/components/tools/`. Its
  English copy stays inline; translations are *overrides* keyed by tool id (see i18n below), so
  adding a tool never means touching eight files.
- `src/lib/json/ops.ts` — the request/response protocol between UI and worker. `worker.ts` runs it
  off the main thread; `useJsonWorker.ts` is the React side and drops replies from superseded
  keystrokes. **All parsing, validation and diffing goes through here** — that is what keeps
  heavyweight dependencies out of the main bundle and multi-megabyte documents from freezing the
  page.
- `src/lib/json/types.ts` vs `parse.ts` — components import `types.ts` (dependency-free helpers).
  `parse.ts` pulls in a second JSON parser for error positions and must stay worker-only.
- **Comments and trailing commas are accepted everywhere JSON is read.** `src/lib/json/comments.ts`
  blanks them without moving any offset, so parse errors and schema markers still line up. A
  document that has them is never reported as plain "Valid JSON". `src/lib/jsoncLanguage.ts` teaches
  the editor to skip them.
- `src/lib/json/document.ts` and `format.ts` — a document as ranges of its source text, and the one
  formatter, which keeps comments. **No JSON page may show or save text rebuilt from parsed values**:
  `JSON.stringify(JSON.parse(...))` rounds long numbers, drops repeated keys and reorders others.
  `numbers.ts` compares numbers by exact value. `document.ts` and `numbers.ts` stay free of
  dependencies, because the viewer loads `document.ts` on the main thread.
- `src/lib/useTidy.ts` — Tidy and Undo tidy for one editor. Every change to that editor's text goes
  through the functions it returns. **Never persist the original it holds for undo.**
- `src/lib/editorDoc.ts` — writes whole documents into the editors. `DocSync` does this, not the
  `@uiw` wrapper, so a late render cannot overwrite newer typing.
- **Share links** (`src/lib/share.ts`, `src/components/Share.tsx`) carry the document in the URL
  fragment, which browsers do not send to a server. The inline script at the top of
  `BaseLayout.astro` takes it out of the address and hands it to the island. These links are not
  encrypted.
- `src/lib/jsonShare.ts` — the link formats of `/json/share`: plain, and encrypted with a passphrase
  and an optional expiry. **Sent links live for years, so a format never changes**: a new one gets a
  new marker, and `normalizePassphrase` is part of the format. The expiry is decrypted and checked
  before the document. In `JsonShare.tsx` a received document never reaches the state that holds the
  draft. The received link stays in `sessionStorage` as it arrived. **Never persist a passphrase or an
  unlocked document.** The page keeps its wording plain; the exact description is on `/privacy`.
- `src/lib/json/repair.ts` — the repair behind `/json/fix` and the validator's Smart fix. Edits
  the original text, lists every change, and changes nothing if the result would not parse. Never
  persist or report its input anywhere.
- `src/lib/json/csv.ts` — both directions of `/json/csv`. It works on source text, never on parsed
  numbers or objects, so digits, key order and `__proto__` survive. Anything it renames, skips or
  leaves out must be counted in `CsvNotes` and shown.
- `src/lib/json/typescript.ts` — `/json/typescript`. The output must compile and must accept the
  document it came from, so a name may never collide with another, a reserved word or a global type
  (`TAKEN`), and nothing is guessed that the document does not show.
- `src/lib/text/` — the text tools follow the same worker arrangement: `ops.ts` is the protocol,
  `worker.ts` runs it, `src/lib/useTextWorker.ts` is the React side. `count.ts` segments by the
  *content's* detected language; `format.ts` and `typography.ts` follow the *page's* locale.
  `useTextWorker.ts` is a deliberate copy of the JSON hook: `new Worker(new URL(...))` must be a
  literal for the bundler to emit the chunk.
- `src/lib/jwt/` — decoding, signing and verification, on the main thread with WebCrypto.
  `algorithms.ts` is the one algorithm table, shared so signing and verifying cannot drift apart.
  Keys and secrets live only in React state: **never persist them** to `localStorage`.
  These modules return fault codes, not sentences, so islands can translate them.
- `src/lib/encode/` — the Base64 and URL tools, with the same worker arrangement
  (`src/lib/useEncodeWorker.ts`). Input is text or a `Blob`; a file is read in the worker. Faults
  are codes with a line and column. `src/components/ConvertPanels.tsx` is the UI both tools share.
  Their input is often a credential: **never persist it, and never add a share link.** Only the
  switches are saved. Decoded bytes that are not UTF-8 are offered as a file, never shown as text.
- `src/styles/global.css` — every colour is a `--fg-*` token declared twice (dark default, light
  override) and mapped into Tailwind via `@theme inline`. Components reference semantic names
  (`bg-anvil`, `text-temper`), never raw colours, so theming is a token swap. **Read DESIGN.md
  before touching the visual system** — in particular the three separate heat ramps and why they
  cannot be collapsed into one.
- Tailwind v4 has no config file; the theme lives in `@theme inline` in `global.css`.
- `src/components/JsonEditor.tsx` — the shared CodeMirror wrapper. Pass `theme="none"`; @uiw
  otherwise injects a light theme with a white background that fights the token theme.

## Languages

The site publishes in eight: English at the site root, and `es de fr pt-br ja ru zh` under a path
segment. **English URLs never move** — they are indexed and ranking, and `/en/…` does not exist.

- `src/lib/i18n/locales.ts` — the locale list. Adding one means an entry here, a `ui/<seg>.ts`, a
  `tools/<seg>.ts`, three lines in `i18n/index.ts`, one in `astro.config.mjs` and one in
  `public/sw.js`. The last two are plain JS and cannot import the TS module, so they are kept in
  step by hand — the comments in both say so.
- `src/lib/i18n/ui/en.ts` — **the string contract.** Every other locale is typed `UIStrings`, so a
  missing key is an `astro check` error rather than an English word mid-paragraph. There is no
  runtime fallback for these, on purpose.
- `src/lib/i18n/format.ts` — `fill()`, `plural()` and `parseRich()`. The only i18n module a React
  island may import: it pulls in no dictionary. **An island that imports a dictionary drags all
  eight into the client bundle**, which is the one thing this design exists to prevent. Islands
  receive a `strings` prop instead, so their JavaScript is byte-identical in every language.
- Plurals go through `Intl.PluralRules`, which is why `ru` carries `few`/`many` and `ja`/`zh`
  carry only `other`. Do not hand-roll a count.
- Prose strings take exactly three marks — `**bold**`, `` `code` ``, `[label](/path)` — rendered
  by `src/components/Rich.astro`. Nothing from a dictionary reaches `set:html`.
- Pages: `src/pages/<route>.astro` is English, `src/pages/[lang]/<route>.astro` is everything
  else, and both are thin wrappers around one component in `src/components/pages/`.
- `/privacy` carries a note on translated pages saying the English governs. Keep it. A
  mistranslated privacy claim is a false statement about what the software does.

The self-hosted faces are **latin-subset only**. Cyrillic and CJK fall through to the system
faces named at the tail of each stack in `global.css` — shipping a CJK webfont would cost those
visitors more than the whole rest of the page.

## Deploy

Cloudflare Pages, build `npm run build`, output directory `dist`. `public/_headers` and
`public/_redirects` ship as-is, apart from the tokens `scripts/csp-hashes.mjs` fills in.

## Offline

"Load a tool, disconnect, keep using it" is a promise the site makes in print. Two things hold it:

- **Workers start on mount**, not on first use (`use*Worker.ts`), so a tool has every script it needs
  once its page has loaded. For the same reason, **do not load anything lazily**: a dynamic
  `import()` or a fetch on first click breaks the promise for a first-time visitor.
- **`public/sw.js`** saves the whole build's assets and the visitor's language at install. It is
  hand-written; `scripts/precache.mjs` fills in the file lists and a build hash after the build. Each
  build gets its own caches and an incomplete install is refused, so saved HTML never points at
  scripts that are gone. Bump `VERSION` when the strategy changes. New pages need no edit there.

The service worker is not registered on `localhost`. Test it on `http://127.0.0.1:<port>`.

## Astro reference

Full documentation: https://docs.astro.build
