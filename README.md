# UtilDock

**Your dock for developer utilities.** — [utildock.dev](https://utildock.dev)

Small, sharp developer tools that are free, ad-free, and run entirely in your browser.

| Tool | What it does |
| --- | --- |
| [JSON Viewer](https://utildock.dev/json/viewer/) | Collapsible tree with search and path copy |
| [JSON Validator](https://utildock.dev/json/validator/) | Syntax errors with line numbers, plus JSON Schema |
| [JSON Comparator](https://utildock.dev/json/diff/) | Structural diff that ignores key order |
| [JSON Formatter](https://utildock.dev/json/formatter/) | Pretty-print, minify, sort keys |
| [JWT Decoder](https://utildock.dev/jwt/decoder/) | Read a token's claims and verify its signature |
| [JWT Encoder](https://utildock.dev/jwt/encoder/) | Build and sign a token |
| [Word Counter](https://utildock.dev/text/counter/) | Words, characters, sentences, reading time |
| [Text Formatter](https://utildock.dev/text/formatter/) | Clean up whitespace, case and wrapping |

## Nothing leaves your browser

There is no backend. Every tool is JavaScript running in your tab, and the shipped
Content-Security-Policy is an allowlist — `default-src 'self'`, with `connect-src` naming this
origin and Google's analytics endpoints and nothing else — so a compromised dependency has
nowhere to send anything. No ads, no accounts, no hosted fonts, and no document you paste is ever
part of any request.

The one third-party script is a Google Tag Manager container for page-view counting. It is not
loaded until a visitor grants consent, so declining — or never answering — makes zero third-party
requests and sets no cookies. See [the privacy page](https://utildock.dev/privacy/) for exactly
what it collects.

You can check this in one move: load a tool, go offline, and keep using it.

## Licence

The source is published so that the privacy claim above can be verified, not as an invitation to
reuse it. UtilDock is licensed under the [PolyForm Strict 1.0.0](./LICENSE.md) licence: you may
read, inspect and audit this code, and use it for noncommercial purposes, but you may **not**
redistribute it or make changes or new works based on it. "UtilDock" and the UtilDock logo are
not covered by that licence.

## Development

```bash
npm install
npm run dev       # dev server (daemonized — stop with `npx astro dev stop`)
npm run build     # static build to dist/
npm run check     # types and templates
npm run assets    # regenerate icons and the OG image
```

Built with [Astro](https://astro.build) (static output), React islands, Tailwind CSS 4 and
CodeMirror 6. Parsing, validation and diffing run in a Web Worker so large documents never block
the page.

See [AGENTS.md](./AGENTS.md) for architecture notes and the constraints that shape the codebase.

## Deploying

Cloudflare Pages, with **build command** `npm run build` and **output directory** `dist`.
`public/_headers`, `public/_redirects` and `public/sw.js` ship as static files.
