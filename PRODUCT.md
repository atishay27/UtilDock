# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: developers at organizations with strict data-handling policies — finance, health,
government, and enterprises where pasting a payload into an unknown website is a policy violation,
not just a bad habit. They are mid-task, holding a real request body, log line, or API response,
and the question they need answered before using any tool is "am I allowed to put this here?"

UtilDock's job for them is to be the tool they are permitted to use.

A secondary audience follows from the same work: any developer debugging real payloads who would
rather not send them to a stranger. They benefit from the same guarantee without needing to think
about it.

## Product Purpose

A dock of small developer utilities that run entirely in the browser, so that using one is never a
data-disclosure decision.

The category's incumbents are ad-supported, and most post what you paste to a server. UtilDock
exists to remove that trade: the same everyday tasks — read this JSON, check it, compare it,
reshape it — with nothing transmitted and nothing to consent to.

Success is a dependable utility that stays fast, stays correct, and does not rot. There are no
growth or traffic targets. Quality and longevity outrank reach.

## Positioning

Competitors *claim* client-side processing. UtilDock can prove it three ways a security reviewer
accepts:

- there is no backend to receive a document;
- the shipped Content-Security-Policy names this origin and no other. A compromised dependency has
  nowhere to send a document, because the browser blocks the request;
- a tool that has loaded works with the network disconnected, and after the first visit so does every
  other one in that language, which no server-backed tool can fake.

The differentiator is verifiability, not the claim. Anyone can assert "your data never leaves your
browser"; the value here is that a skeptical reviewer can check it in under a minute — open the
Network panel, use a tool, and watch nothing be sent.

**Be precise about what the CSP does.** With `connect-src 'self'` and no other host in any
directive, the browser blocks scripts, images, fonts and background requests to every other origin.
It does not govern a page navigating itself elsewhere, or WebRTC. Those are held by how the tools
are written, so do not claim the browser makes exfiltration impossible.

## Operating Context

Used mid-task, in a browser tab beside an editor, terminal, or API client. Sessions are short and
interruptive: paste, get an answer, leave. Inputs are frequently real production data, often large,
often malformed — malformed input is a normal case, not an error case.

Adoption inside a constrained organization may involve a second person: a security reviewer or
policy owner who evaluates the site without ever using a tool on it. That evaluation path is part
of the product, not marketing around it.

## Capabilities and Constraints

Live today: fourteen tools. JSON formatter, viewer, validator, repair, comparator, CSV converter,
TypeScript generator and sharing by link; JWT decoder and encoder; word counter and text formatter;
Base64 and URL encoder/decoder. Longer term this is a **broad** developer-utility dock — hashing,
identifiers, time, expressions — not a JSON-only site. Breadth is the intent; the tool registry
(`src/lib/tools.ts`) exists to make adding one cheap.

Durable technical constraints, all currently true and all load-bearing:

- **No backend.** Static hosting (Cloudflare Pages). All computation happens in the page.
- **No `eval`.** The CSP omits `'unsafe-eval'`, so libraries that compile code at runtime cannot be
  used. This already forced schema validation onto `@cfworker/json-schema` (an interpreter) instead
  of ajv (a code generator). Every future dependency faces the same test.
- **Full offline operation is a protected property**, not a side effect of being static. A feature
  that only works online does not ship.
  README.md lists the exact limits; keep it and `/privacy` in step with them.
- **Heavy work runs in a Web Worker** so large documents never freeze the page.
- Only client-side persistence: `localStorage` holds a tool's current input and preferences.
  Input that is usually a credential is held in memory only: JWT keys and secrets, and everything
  entered in the Base64 and URL tools, which have no share links either. Share JSON keeps the link
  it is reading in `sessionStorage`, as it arrived, and its passphrases in memory only.
- **A link cannot be cancelled, and an expiry date only stops this site from opening it.** There is no
  server to hold either. Never describe an expired link as deleted.

### Permanent commitments

Confirmed as never-break, not launch stances:

- **Never ads.** This rules out the funding model every competitor uses.
- **Never accounts or sign-up.** No login, no user records, nothing to breach — which also rules
  out sync, saved workspaces, and team features.
- **Never a request that carries the visitor's document.** No tool reads an editor buffer into a
  request, to any origin, for any reason. This is the commitment the whole product rests on, and it
  is the one that cannot be traded away. It is narrower than "nothing leaves the browser" — say the
  narrow thing, because the narrow thing is the one that is true.
- **Never analytics.** No measurement of visitors by us or by a third party, cookieless and
  first-party kinds included.
- **No CDN, no hosted fonts, no embeds, no third-party scripts.** Every font, icon, style, image
  and script is served from this origin.

### Analytics: removed

**The site has no analytics.** The commitment has changed twice, and the record is kept here rather
than quietly deleted:

- It first read *"No analytics script, of any kind, including cookieless ones."*
- In August 2026 that was broken deliberately: Google Analytics 4, through a Google Tag Manager
  container, gated behind consent, to learn which tools were used.
- In December 2026 it was removed. The owner's requirement is that no JSON can ever be read by
  anyone, "including us or third party". With Google's hosts in the CSP and a remotely configured
  script on the page, that rested on configuration and care. Without them the browser enforces it.

The cost is accepted: we do not know which tools are used, and decide what to build without that.

`BaseLayout.astro` keeps a small script that deletes the old consent answer and `_ga` cookies from
returning visitors' browsers. It can go from 2029, when the last of those cookies has expired.

### Required for the primary audience

- Fully offline operation for the tools themselves (already true).
- A plainly worded page stating what is stored, what is transmitted, and what the CSP forbids —
  something a developer can forward to a security team. `/privacy` does this.
- **Publicly inspectable source.** Met: the repository is public at
  `github.com/atishay27/UtilDock`. Nothing on the site should be linking to it yet, which is a gap
  worth closing — the "verify it yourself" position is weaker while the source is public but
  unfindable from the product.

### Open decisions — record, do not invent

- **Self-hosting is not a requirement.** It was offered and not chosen, so no architecture decision
  should be justified by it.
- **Which tool comes next is unset.** Breadth is committed; sequence is not.
- No decision has been made about funding or long-term maintenance ownership. Licensing is
  decided: PolyForm Noncommercial 1.0.0 (`LICENSE.md`).

## Brand Commitments

- Name: **UtilDock**. Domain `utildock.dev`, owned.
- Tagline: **"Your dock for developer utilities."** Fixed.
- The "dock" metaphor is the product's organizing idea: a place tools are docked, added to over
  time.

## Evidence on Hand

Live at `https://utildock.dev`, but with no audience yet: there are no testimonials, no press, no
reviews, and no traffic figures: nothing measures visits.
**Future work must not fabricate any of these** — no invented user counts, no "trusted by" claims,
no fictional reviews.

What genuinely exists and can be shown:

- A working, verifiable privacy guarantee, demonstrable live by disconnecting the network.
- Measured performance facts from this build: a 1.58 MB / 36,000-object document formats with a
  worst main-thread stall of 106 ms; the tree viewer renders 34 DOM nodes for 144,003 expanded rows.
  These are real and citable.
- Generated brand assets in `public/` (icons, OG card), reproducible via `npm run assets`.
- A public repository at `github.com/atishay27/UtilDock`.

## Product Principles

1. **The guarantee is the product.** Any feature that cannot survive "nothing leaves the browser"
   is not a feature of this product, however useful it would be.
2. **Prove, don't assert.** Every privacy claim must be checkable by a skeptic in minutes — offline
   operation, readable source, plain-language guarantees. Unverifiable claims are worth less than
   no claim.
3. **Breadth is earned one tool at a time.** The dock grows, but a new tool ships only when it meets
   the same bar as the ones already live. A wide drawer of mediocre tools defeats the purpose.
4. **Built for real inputs.** Large, malformed, and deeply nested data are the normal case. Handling
   them well is the baseline, not an optimization.
5. **Longevity over reach.** No growth targets. Prefer decisions that keep the site correct and fast
   in five years over ones that would attract attention now.
