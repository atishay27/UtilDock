# UtilDock

**Your dock for developer utilities.** — [utildock.dev](https://utildock.dev)

Small, sharp developer tools that are free, ad-free, and run entirely in your browser.
Published in eight languages.

| Tool | What it does |
| --- | --- |
| [JSON Formatter](https://utildock.dev/json/formatter/) | Pretty-print an unreadable response, or minify it |
| [JSON Viewer](https://utildock.dev/json/viewer/) | Explore a payload too big to scroll through |
| [JSON Validator](https://utildock.dev/json/validator/) | Find the exact line something is rejecting |
| [JSON Comparator](https://utildock.dev/json/diff/) | See what actually changed between two documents |
| [JWT Decoder](https://utildock.dev/jwt/decoder/) | Read a token's claims, and prove its signature |
| [JWT Encoder](https://utildock.dev/jwt/encoder/) | Build a token from claims, and really sign it |
| [Word Counter](https://utildock.dev/text/counter/) | Words, characters, sentences and paragraphs at once |
| [Text Formatter](https://utildock.dev/text/formatter/) | Strip the mess out of text somebody else wrote |

## Nothing you paste leaves your browser

There is no backend. Every tool is JavaScript in your own tab, and the shipped
Content-Security-Policy is an allowlist: `default-src 'self'`, with `connect-src` naming this
origin and Google's analytics endpoints and nothing else. No ads, no accounts, no hosted fonts.

The one third-party script is a Google Tag Manager container for counting page views. It is not
loaded until a visitor grants consent, so declining makes zero third-party requests and sets no
cookies. Details on [/privacy](https://utildock.dev/privacy/).

Check it in one move: load a tool, go offline, keep using it.

## Development

```bash
npm install
npm run dev       # dev server
npm run build     # static build to dist/
npm run preview   # serve dist/
npm run check     # types and templates
npm run fonts     # re-download the self-hosted faces
npm run assets    # regenerate favicon and PWA icons
```

Astro 7 static output, React 19 islands, Tailwind 4 and CodeMirror 6. Parsing, validation and
diffing run in a Web Worker so large documents never block the page.

Architecture notes and the constraints that shape the codebase: [AGENTS.md](./AGENTS.md).
Contributing: [CONTRIBUTING.md](./CONTRIBUTING.md).

## Licence

[PolyForm Noncommercial 1.0.0](./LICENSE.md) — fork it, change it, run it, and pull requests are
welcome. Any commercial use is not permitted, including hosting a copy that carries advertising.
That is source-available rather than open source in the OSI sense, and deliberately so.
"UtilDock" and the logo are not covered by the licence.
