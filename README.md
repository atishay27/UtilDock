# UtilDock

**Your dock for developer utilities.** — [utildock.dev](https://utildock.dev)

Small, sharp developer tools that are free, ad-free, and run entirely in your browser.
Published in eight languages.

| Tool | What it does |
| --- | --- |
| [JSON Formatter](https://utildock.dev/json/formatter/) | Pretty-print an unreadable response, or minify it |
| [JSON Viewer](https://utildock.dev/json/viewer/) | Explore a payload too big to scroll through |
| [JSON Validator](https://utildock.dev/json/validator/) | Find the exact line something is rejecting |
| [Fix JSON](https://utildock.dev/json/fix/) | Repair broken JSON, and see every change |
| [JSON Comparator](https://utildock.dev/json/diff/) | See what actually changed between two documents |
| [JSON CSV Converter](https://utildock.dev/json/csv/) | Turn JSON into CSV, or CSV into JSON |
| [JSON to TypeScript](https://utildock.dev/json/typescript/) | Turn a JSON document into TypeScript types |
| [Share JSON](https://utildock.dev/json/share/) | Turn JSON into a link, with an optional passphrase |
| [JWT Decoder](https://utildock.dev/jwt/decoder/) | Read a token's claims, and prove its signature |
| [JWT Encoder](https://utildock.dev/jwt/encoder/) | Build a token from claims, and really sign it |
| [Word Counter](https://utildock.dev/text/counter/) | Words, characters, sentences and paragraphs at once |
| [Text Formatter](https://utildock.dev/text/formatter/) | Strip the mess out of text somebody else wrote |
| [Base64 Encode / Decode](https://utildock.dev/encode/base64/) | Turn text or a file into Base64, or back again |
| [URL Encode / Decode](https://utildock.dev/encode/url/) | Percent-encode a value or a URL, or decode one |

## Nothing you paste leaves your browser

There is no backend. Every tool is JavaScript in your own tab, and the shipped
Content-Security-Policy names this origin and no other, so the browser blocks scripts and
background requests to anywhere else. No analytics, no cookies, no ads, no accounts, no hosted
fonts. Details on [/privacy](https://utildock.dev/privacy/).

Check it in one move: load a tool, go offline, keep using it.

### What works offline

- **A tool that has loaded** keeps working when the connection goes, even if you had not used it yet.
- **After the first visit**, a service worker saves every page in your language, with all scripts and
  fonts. Every tool then opens and reloads offline, share links included. The save starts when the
  first page has loaded and takes a few seconds.
- **What cannot work offline:** the first visit itself; a language you have never opened; a forced
  reload (Shift+Reload), which skips the service worker; and reloading in browsers or private windows
  without service workers or after the browser has cleared its storage.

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
