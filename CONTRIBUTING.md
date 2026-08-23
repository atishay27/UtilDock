# Contributing

Bug reports and pull requests are welcome. Open an issue first for anything larger than a fix —
it saves you writing code against a design decision you could not have known about.

## Running it

```bash
npm install
npm run dev
npm run check     # must pass before you open a PR
```

Read [AGENTS.md](./AGENTS.md) before your first change. Three constraints there are not style
preferences and a PR that breaks them cannot be merged:

- **No new third-party origin.** The Content-Security-Policy in `public/_headers` is an
  allowlist, and `/privacy` describes it precisely. Anything that adds an origin has to change
  both, in the same commit.
- **No `eval`.** The CSP omits `'unsafe-eval'`, so a library that compiles code at runtime will
  not run.
- **A React island must not import a translation dictionary.** Islands take a `strings` prop; an
  import drags all eight languages into the client bundle.

Adding a tool means one entry in `src/lib/tools.ts`, one page under `src/pages/`, one component
under `src/components/tools/`. New component files need a dev server restart or Tailwind will not
generate their classes.

## Sign off your commits

```bash
git commit -s
```

That appends a `Signed-off-by:` line, certifying under the
[Developer Certificate of Origin](https://developercertificate.org/) that you wrote the patch or
otherwise have the right to submit it.

By submitting a contribution you also agree that it is licensed under this project's licence
([PolyForm Noncommercial 1.0.0](./LICENSE.md)), and you grant the maintainer a perpetual,
worldwide, irrevocable, royalty-free licence to use, modify, sublicense and relicense it as part
of UtilDock — including under different terms, should the project's licence ever change.
