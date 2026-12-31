/**
 * English is the source of truth for the string set.
 *
 * Every other locale is typed as `UIStrings`, so a missing or misspelled key is
 * a build error rather than an English word appearing in the middle of a German
 * page. There is deliberately no runtime fallback for these: `astro check` is
 * the completeness guarantee, and a fallback would let a locale ship half
 * translated without anyone noticing.
 *
 * Two conventions in the values:
 *
 *  - `{name}` is a placeholder filled by `fill()`. The braces are part of the
 *    string, so a translator can move them wherever their grammar wants them.
 *  - Counted phrases are `{ one, other, ... }` objects resolved by
 *    `plural()` through `Intl.PluralRules`, which is why Russian gets `few`
 *    and `many` and Japanese gets neither.
 *
 * Prose strings accept a deliberately tiny markup: `**bold**` and
 * `[label](href)`. `<Rich>` renders exactly those two and escapes the rest —
 * nothing here is ever passed to `set:html` raw.
 */

import { p } from '../format';

export const en = {
  chrome: {
    skipToContent: 'Skip to content',
    homeAria: 'UtilDock home',
    navTools: 'Tools',
    navSite: 'Site',
    breadcrumb: 'Breadcrumb',
    home: 'Home',
    soon: 'soon',
    comingSoon: 'coming soon',
    categoryTools: '{category} tools',
    allCategoryTools: 'All {category} tools',
    openToolsMenu: 'Open tools menu',
    closeToolsMenu: 'Close tools menu',
    toolsButton: 'Tools',
    privacyPill: 'Nothing leaves this tab',
    privacyPillMobile: 'What you paste stays in this tab',
    open: 'Open',
  },

  theme: {
    toLight: 'Switch to light theme',
    toDark: 'Switch to dark theme',
    title: 'Switch theme',
    light: 'Light',
    dark: 'Dark',
  },

  footer: {
    tagline: 'Your dock for developer utilities.',
    blurb: 'Free, ad-free, and everything runs in your own browser.',
    about: 'About',
    privacy: 'Privacy',
    copyright: '© {year} UtilDock',
    language: 'Language',
    languageAria: 'Choose a language',
  },

  tool: {
    taglineSuffix: 'runs in this tab, never sent anywhere',
    howItWorks: 'How the {name} tool works',
    otherTools: 'Other tools',
    commonQuestions: 'Common questions',
  },

  home: {
    title: 'Free JSON, JWT and Base64 tools in your browser',
    description:
      'Free online developer tools: JSON formatter, validator, fixer, diff and CSV converter, JWT decoder, Base64, word counter. They run in your browser, no ads.',
    headlineLead: 'Developer tools that never',
    headlineAccent: 'touch a server.',
    lede: 'Small, sharp utilities that run entirely in this tab — free, ad-free and with no sign-up. A JSON [formatter](/json/formatter), [viewer](/json/viewer), [validator](/json/validator), [fixer](/json/fix) and [comparator](/json/diff), converters from JSON to [CSV](/json/csv) and [TypeScript](/json/typescript), a [JWT decoder](/jwt/decoder) that checks signatures without ever seeing your key, and [Base64](/encode/base64) and [URL](/encode/url) encoding in both directions.',
    assurances: ['Nothing uploaded', 'Nothing logged', 'No account, no limits'],
    closeLine: 'Unplug the network. It still works.',
    closeCta: 'How that is true',
    keywords: [
      'developer tools',
      'json tools',
      'online json formatter',
      'free developer utilities',
      'json to csv',
      'base64 decode online',
    ],
  },

  hub: {
    chooseHeading: 'Choose a tool',
    toolCount: p({ one: '{count} tool · more coming', other: '{count} tools · more coming' }),
    notes: [
      {
        head: 'Nothing you paste is uploaded',
        body: 'Every tool here is JavaScript running in your own tab. Paste a production payload with the network disconnected and it still works — there is no server of ours that could receive it.',
      },
      {
        head: 'No ads, no account, no limit',
        body: 'No interstitials, no sign-up and no cap on how much you can paste. The page you land on is the tool.',
      },
    ],
    closeLine: 'Check the claim in your Network panel.',
    closeCta: 'How that is true',

    categories: {
      json: {
        title: 'JSON Tools — free, ad-free, in your browser',
        description:
          'Free online JSON tools: format, validate, fix, view and compare JSON, or convert it to CSV and TypeScript. No ads, and nothing you paste is uploaded.',
        keywords: [
          'json tools',
          'json tools online',
          'free json tools',
          'online json formatter and validator',
          'compare json online',
          'fix json online',
        ],
        headlineLead: 'Every JSON tool,',
        headlineAccent: 'in one tab.',
        lede: 'Eight sharp tools for working with JSON — a tree [viewer](/json/viewer), a syntax and schema [validator](/json/validator), a [repair tool](/json/fix) for broken documents, a visual [comparator](/json/diff), a [CSV converter](/json/csv), a [TypeScript generator](/json/typescript), a [formatter and minifier](/json/formatter) and a page to [share a document](/json/share) as a link. All free, all ad-free, and every one of them parses your document in this tab rather than on a server.',
        note: {
          head: 'Built for large documents',
          body: 'Parsing, validation and diffing run on a worker thread, so a multi-megabyte document is worked without the page seizing while you type.',
        },
      },
      jwt: {
        title: 'JWT Tools — decode, verify and sign online',
        description:
          'Free online JWT tools: decode a token, verify its signature, or build and sign a new one. Your token and your key stay in the browser.',
        keywords: [
          'jwt tools',
          'decode jwt online',
          'jwt decoder online free',
          'verify jwt signature online',
          'create jwt token online',
        ],
        headlineLead: 'Read the token.',
        headlineAccent: 'Trust the signature.',
        lede: 'Two tools for JSON Web Tokens — a [decoder](/jwt/decoder) that shows every claim and checks the signature against a key you supply, and an [encoder](/jwt/encoder) that builds and signs a fresh token. Signing runs on WebCrypto in this tab, so the secret you paste is never transmitted.',
        note: {
          head: 'Your key never leaves the tab',
          body: 'Signing and verification run on WebCrypto, the browser’s own primitive. The key is held in memory, used, and dropped. It is deliberately never saved.',
        },
      },
      text: {
        title: 'Text Tools — count words and tidy up text',
        description:
          'Free online text tools: count words, characters and sentences, or clean up spacing, case and punctuation. Runs entirely in your browser.',
        keywords: [
          'text tools',
          'word counter online',
          'character count online',
          'text formatter online',
          'remove extra spaces from text',
        ],
        headlineLead: 'Measure the writing,',
        headlineAccent: 'then tidy it.',
        lede: 'Two tools for prose — a [counter](/text/counter) that reports words, characters, sentences and reading time as you type, and a [formatter](/text/formatter) that fixes spacing, case and punctuation to the conventions of the language you are working in. Nothing you paste leaves the page.',
        note: {
          head: 'Correct in every script',
          body: 'Counting and formatting follow Unicode segmentation, so Japanese is counted by its words rather than reported as one, and French keeps the space before its punctuation instead of losing it.',
        },
      },
      encode: {
        title: 'Encoding Tools — Base64 and URL encoding',
        description: 'Free online encoding tools: encode and decode Base64, for text and files, and percent-encode or decode URLs. Nothing you enter is uploaded or saved.',
        keywords: [
          'encoding tools',
          'base64 encode online',
          'base64 decode online',
          'url encode online',
          'url decode online',
        ],
        headlineLead: 'Encode it.',
        headlineAccent: 'Or read it back.',
        lede: 'Two tools for text that has to travel through something else. The [Base64 tool](/encode/base64) handles text and files in both directions, and the [URL tool](/encode/url) handles percent-encoding and shows what is in a query string. When an input is broken, both say where.',
        note: {
          head: 'Your input is not saved',
          body: 'Encoded text is often a password or a token. These tools keep what you enter in memory only: it is not written to this browser’s storage, there is no share link, and reloading the page clears it.',
        },
      },
    },
  },

  notFound: {
    title: 'Page not found',
    description: 'That page does not exist on UtilDock.',
    headline: 'That page does not exist.',
    body: 'The link may be out of date, or the address mistyped. Every tool on UtilDock is listed below.',
    cta: 'Back to home',
    allTools: 'All tools',
  },

  about: {
    title: 'About — who builds UtilDock and why',
    description:
      'Why UtilDock exists: small, fast developer utilities that run entirely in your browser, built by one developer, with no ads and nothing you paste ever uploaded.',
    heading: 'About UtilDock',
    whyHeading: 'Why this exists',
    why: [
      'Every developer needs to pretty-print some JSON or work out why two payloads disagree. The tools that come up first for those searches tend to be buried in ads, interrupted by cookie walls, and — most uncomfortably — they often post whatever you paste to a server you know nothing about. That is a bad trade when the thing you are debugging is a production payload.',
      'UtilDock is the opposite of that: a small set of sharp tools, no advertising, no sign-up, and nothing you paste ever leaving your machine.',
    ],
    builtHeading: 'How it is built',
    built: [
      "The site is static — HTML, CSS and a little JavaScript, served from Cloudflare's edge. Each tool is a self-contained component that hydrates only on its own page, so the pages you are not using cost you nothing. The heavy work (parsing, validating, diffing) happens in a Web Worker, which is why a multi-megabyte document does not freeze the page while you type.",
      'There is no backend. That is a deliberate constraint: a tool that cannot send your data anywhere cannot leak it. Read the [privacy page](/privacy) for the details.',
    ],
    todayHeading: 'What is here today',
    today:
      'JSON came first because it is what most of us reach for most often, and a JWT decoder followed — including signature verification, which runs on the browser\'s own WebCrypto so the key never leaves your machine either. Tools for counting and tidying text came next, then a repair tool for broken JSON, converters to CSV and TypeScript, and Base64 and URL encoding. The list will keep growing, always under the same rules: fast, free, ad-free, and entirely client-side.',
  },

  privacy: {
    title: 'Privacy — nothing you paste leaves your browser',
    description:
      'UtilDock runs entirely in your browser. No document you paste ever leaves your device — there is no server that could receive it.',
    heading: 'Privacy Policy',
    updated: 'Last updated {date}',
    updatedDate: 'December 2026',
    /**
     * Shown only on translated pages. A privacy policy is the one page where a
     * translator's slip becomes a false statement about what the site does, so
     * the translated text is offered as a convenience and the English is what
     * governs. Standard practice, and honest.
     */
    translationNote:
      'This is a translation provided for convenience. If it differs from the English version, the English version applies.',
    lead: '**Nothing you paste into UtilDock ever leaves your browser.** Every tool is JavaScript running in your own tab. Your JSON is never sent to a backend, never written to a log, and never seen by us — there is no server of ours that could receive it. The one exception is your choice: a share link you create and send carries the document inside it.',
    howHeading: 'How the tools work',
    how: [
      'UtilDock is a static website. When you open a tool, your browser downloads some HTML, CSS and JavaScript, and everything after that happens locally. Parsing, formatting, validating, comparing and converting all run inside your tab. Opening a file with the **Load** button — or dropping one onto the page — reads it from your disk into memory; it is not an upload.',
      'Because there is no backend, the content you work with is never transmitted, logged or retained anywhere. Once a tool has loaded, you can disconnect from the internet and it keeps working.',
      '**Working offline.** Right after your first visit, your browser saves a copy of this site’s pages and scripts. From then on every tool in your language opens and reloads without a connection. The copy is made of our files only and holds nothing you typed. What cannot work offline: the first visit itself, a language you have never opened, a forced reload that skips saved copies, and private windows in browsers that do not keep such copies.',
      '**Share links** hold the document itself, compressed, in the part of the address after `#`. Browsers do not send that part to any server, and the page takes it out of the address bar as it loads. A link is not encrypted, unless you make it on the [Share JSON](/json/share) page with a passphrase: anyone who has it can read the document, and so can any app you send it through. Opening a link in one of the other tools saves the document on that device like anything else typed there. The Share JSON page does not save it that way. Whichever page opens a link, your browser may keep the whole link in its own history, and may copy it to your other devices if you sync your history. A link without a passphrase can be read from there; one with a passphrase stays encrypted. Clearing this site’s data may not remove it, so delete the link from your browser’s history as well.',
      '**With a passphrase**, your browser encrypts the document and its expiry date, each on its own, with AES-256-GCM. The key is made from the passphrase with PBKDF2-HMAC-SHA-256, using 600,000 iterations and a new random salt for every link. The passphrase is not in the link, is never saved and is never sent, so nobody can recover it, including us. Anyone who has the link can keep guessing, so the protection is only as strong as the passphrase. Without the passphrase, a link still shows that it is protected and roughly how large the document is, but not whether it expires.',
      '**An expiry date** limits this site, not the link. Once the passphrase is entered, the page decrypts the date first and compares it with the clock of that device. If the date has passed, it does not decrypt the document. The link itself is not deleted and still holds the encrypted document, so someone who knows the passphrase can get around the check by changing the clock or using other software. A link cannot be cancelled, and anyone who has opened a document can keep a copy.',
    ],
    storedHeading: 'Information stored on your device',
    stored: [
      'So that a refresh does not lose your work, most tools save their current input to your browser\'s `localStorage`, along with your theme choice and a few preferences such as indent size, CSV delimiter or the root name for TypeScript types. Some input is never saved, because it is often a credential: the keys and secrets you enter in the JWT tools, and anything you enter or load in the Base64 and URL tools. It is held in memory only, and reloading the page clears it. What is saved stays on your device, is readable only by UtilDock in your browser, and is never transmitted to us. Clearing your browser\'s site data for this domain removes all of it.',
      'The [Share JSON](/json/share) page saves what you type in the same way, unencrypted, until you press **Clear**, and remembers whether the passphrase switch is on. A link you open there is kept exactly as it arrived in `sessionStorage`, which belongs to that tab. It is removed when you close the tab, when you press **Make a new link**, or when it turns out to have expired. An unlocked document, the passphrase and the key are held in memory only, and reloading or closing the page clears them.',
    ],
    analyticsHeading: 'Analytics and cookies',
    analytics: [
      '**There are none.** UtilDock runs no analytics, sets no cookies and loads no third-party scripts. Its Content-Security-Policy names no origin but this one, so your browser blocks scripts, images and background requests to anywhere else, whatever the code on the page tries to do.',
      'Until December 2026 the site offered Google Analytics, which ran only for visitors who agreed to it. It has been removed. If your browser still holds its `_ga` cookies or your answer to the consent question, any page you open here deletes them.',
      'We do not sell your data, and we do not use advertising networks, social media widgets, session recording or fingerprinting.',
    ],
    hostingHeading: 'Hosting',
    hosting:
      'UtilDock is served by Cloudflare Pages. Like any web host, Cloudflare processes the network requests needed to deliver a page and may retain limited technical data — IP address, user agent, timestamps — for security and abuse prevention, governed by [Cloudflare’s privacy policy](https://www.cloudflare.com/privacypolicy/). That covers requests for the site’s own files. What you paste into a tool is never part of any request, so it is never in any log.',
    securityHeading: 'Security',
    security: [
      "The site is served over HTTPS with a strict Content-Security-Policy that restricts which origins may load code or receive data. This is what keeps the privacy commitment above a property of how the site is built, rather than a promise you simply have to take on trust. You are welcome to verify it: open your browser's developer tools, use any tool on the site, and inspect the requests.",
      'Security issues can be reported to [security@utildock.dev](mailto:security@utildock.dev), or see our [security.txt](/.well-known/security.txt).',
    ],
    childrenHeading: 'Children’s privacy',
    children:
      'UtilDock is a developer tool and is not directed at children. We do not knowingly collect personal information from anyone, including children under 13.',
    changesHeading: 'Changes to this policy',
    changes:
      'If this policy changes, the date at the top of this page changes with it. The commitment that the data you paste stays in your browser is not something we intend to revisit.',
    contactHeading: 'Contact',
    contact:
      'Questions about this policy can go to [security@utildock.dev](mailto:security@utildock.dev).',
  },

  /** The `about` slot beneath each tool. Indexable prose, so it matters. */
  toolAbout: {
    'json-formatter': [
      'Paste or drop a document into the input panel and the formatted result appears as you type. Choose two, three or four spaces, or tabs — whichever your project uses. Switch to **Minify** to strip every byte of whitespace, which is what you want before embedding JSON in an environment variable or a URL.',
      '**Sort keys** rewrites every object with its keys in alphabetical order. Two documents that differ only in key order end up with their keys in the same places, which makes them diff cleanly in version control.',
      'Parsing runs in a Web Worker, so even multi-megabyte documents format without the page going unresponsive while you type.',
    ],
    'json-viewer': [
      'Paste a document into the source panel and it becomes a navigable tree, with objects and arrays collapsible at every level and values coloured by type.',
      'The filter box matches both keys and values, opening whatever it has to open to show you a hit. Hover any row to copy the full path to that value.',
      'Only the rows currently on screen are rendered, so a document with hundreds of thousands of nodes stays smooth to scroll.',
    ],
    'json-validator': [
      'Every syntax error is reported with its exact line and column, and underlined in the editor where it happens. The parser stops at the first problem, so fix that one and anything further down appears.',
      'Turn on **Check against a schema** and a second panel opens for a JSON Schema. Every violation is listed with its path, and clicking one jumps the editor to it.',
      'Both the document and the schema stay in this tab. Neither is uploaded, which is the point when the schema is internal and the document is real.',
    ],
    'json-fix': [
      'Paste a document that will not parse, or load one from a file. The repaired version appears as you type, with a list of **every fix** and the line it was made on. The result is re-indented; **Undo tidy** shows it in your own layout. The text you pasted is never altered.',
      'A fix that had to assume what you meant is marked **guess**: a word wrapped in quotes, `NaN` turned into `null`, or brackets closed at the end of a document that was cut off. Read those before you use the result.',
      'When the repair cannot follow the document it changes nothing and gives you the line and column where it stopped. To check the result against a JSON Schema, take it to the [validator](/json/validator).',
    ],
    'json-diff': [
      'Paste a document into each side. The comparison is structural rather than textual: both documents are parsed first, so reordered keys, different indentation and trailing whitespace never register as changes.',
      'Array elements are matched by identity where one exists — an **id**, **key**, **uuid** or **name** field — so inserting an element at the start reports one addition rather than rewriting everything after it.',
      'Long runs of identical lines fold away, leaving the changes with just enough structure around them to locate each one. Alt + ↑ and Alt + ↓ step through the differences.',
    ],
    'json-csv': [
      'Choose a direction, then paste, drop or load a document. A `.csv`, `.tsv` or `.json` file sets the direction by itself. **Use result as input** turns the result around, which is a quick way to see what survives the trip.',
      'From JSON, each object becomes a row and each key a column, in the order they first appear. A nested object becomes dotted columns such as `customer.city`, and a list inside a row is written as JSON in one cell. Comments and trailing commas are accepted.',
      'From CSV, quoted cells may hold delimiters, quotes and line breaks. Anything the result does not show by itself is listed above it: renamed columns, rows of the wrong length, skipped blank lines. To check the JSON against a schema, take it to the [validator](/json/validator).',
    ],
    'json-typescript': [
      'Paste, drop or load a JSON document and its types appear as you type. Set the **root name** to what the document is, for example `Order`, and choose between `interface` and `type`. Comments and trailing commas are accepted.',
      'Objects in the same list are read together: a key that some of them lack becomes optional, and a value of more than one type becomes a union such as `string | null`. Two objects with the same shape share one declaration. Keys that are not plain identifiers are put in quotes.',
      'The types describe the document you pasted, so a longer sample gives better ones. An empty list can only be `unknown[]`. For rules that types cannot express, such as a date format or a number range, check documents against a JSON Schema in the [validator](/json/validator).',
    ],
    'jwt-decoder': [
      'Paste a token — with or without its `Bearer` prefix — and it splits into its three parts, coloured so you can see where each one ends. The header and payload are decoded to JSON, and the claims are listed again in plain words, with `exp`, `nbf` and `iat` shown as real dates and as how long ago or how far off they are.',
      '**Decoding a JWT is not verifying it.** The first two parts are base64url, not encryption: anyone holding the token can read them, which is why a token is never a place to put a secret. Turn on **Check the signature** and paste the shared secret for an HS algorithm, or a public key for an RS, PS or ES one, and the signature is actually tested — HS256/384/512, RS256/384/512, PS256/384/512 and ES256/384/512, using the browser\'s own WebCrypto.',
      'The key you paste is treated differently from the token: it is never written to `localStorage` and never restored on refresh. Nothing here — token or key — is uploaded, and there is no backend that could receive either.',
    ],
    'jwt-encoder': [
      'Write the header and the payload as JSON, choose an algorithm, and the token is assembled and signed as you type. The **expiry presets** stamp `iat`, `exp` and optionally `nbf` into the payload from a single instant, so the three can never disagree by a second — which is the sort of thing that only fails inside someone else\'s clock-skew tolerance.',
      '`alg` is always written from the algorithm you chose, whatever your header says. That is not a convenience: a header claiming one algorithm over a signature made with another is the setup for the best-known JWT vulnerability, and there is no legitimate token this tool would refuse to make as a result. Every other header field you write is kept exactly as you typed it.',
      'HS secrets shorter than the hash are **rejected by default** — RFC 7518 requires 32 bytes for HS256, 48 for HS384 and 64 for HS512, and a browser will sign with four characters quite happily even though the result can be cracked offline in seconds. The check can be switched off, because reproducing a weak token is sometimes the whole point.',
      'The signing key is treated the way the decoder treats its verification key, and more carefully still: it is never written to `localStorage`, never restored on refresh, and there is no backend that could receive it. A signing key is the most dangerous secret in a system that uses JWTs, so for a production key, minting tokens in your own environment remains the better habit.',
    ],
    'text-counter': [
      'Paste or type into the panel and every count updates at once — words, characters with and without spaces, sentences, paragraphs, lines and UTF-8 bytes. Nothing has to be pressed.',
      'Counting uses the browser\'s own **Unicode text segmentation** rather than splitting on spaces, and the difference is not academic. Japanese and Chinese put no space between words, so a whitespace split reports an entire paragraph as one word; the same split cuts "l\'objet" in two. Segmentation knows where words really break in every script the site publishes in, and reading time for CJK is measured in characters per minute rather than words.',
      'The **limits** panel tracks the caps people actually write against — a 280-character post, a 160-character SMS, a 60-character page title, a 155-character meta description — and the frequency table shows which words you leaned on, which is the quickest way to catch yourself repeating one.',
    ],
    'text-formatter': [
      'Every operation is a switch, and nothing runs until you turn it on. Collapse repeated spaces, strip trailing whitespace, remove blank or duplicate lines, sort lines, convert case, or tidy the punctuation of English prose — in any combination. The result appears beside the input as you type, and **Replace input** folds it back so you can run another pass.',
      'The tool reports what each switch changed — "12 duplicate lines removed", "3 repeated words" — rather than handing back a rewritten document and leaving you to spot the difference. A rule that fired when it should not have is then visible instead of buried.',
      '**It does not fix grammar, and does not claim to.** Agreement, tense and article choice need either a server or a WebAssembly language model; this site has no backend, and its Content-Security-Policy does not permit WebAssembly. What is here instead is the mechanical layer — repeated words, spacing around punctuation, straight quotes, capitalisation — where the right answer is a rule rather than a judgement. Those four are English typographic convention and are off by default, since French spaces its punctuation differently and CJK does not space it at all.',
    ],
    base64: [
      'Choose **Encode** or **Decode**, then type, paste, or drop a file. Text is encoded as UTF-8, so accents, emoji and every script survive. A file is encoded byte for byte. **URL-safe** swaps `+` and `/` for `-` and `_`, and a file can also be written as a `data:` URI.',
      'The decoder reads both alphabets, with or without the `=` at the end, and ignores spaces and line breaks. It also takes a `data:` URI, a PEM block or a `Basic` header as it is. A character that does not belong is reported with its line and column.',
      'Bytes that are not UTF-8 text are never shown as if they were. You are told, and can download them as a file. Decoded text is always shown as plain characters, never as a web page.',
      'What you enter is **not saved in this browser**, and this tool has no share link. Only the switches are remembered. For a JSON Web Token, use the [JWT decoder](/jwt/decoder).',
    ],
    'url-encoder': [
      '**Component** is for one value that goes into a URL, such as a search term. It also escapes `/`, `?`, `&` and `=`, like `encodeURIComponent`. **Full URL** is for a whole address. It leaves those characters alone because they hold the URL together, like `encodeURI`.',
      'Decoding works the same way round. Component decodes every escape. Full URL keeps escapes such as `%2F` and `%26`, because decoding them would change what the URL means. Turn on **+ as space** for data from an HTML form.',
      'When the input is a URL, its parts and query parameters are listed below the result, each one decoded. A broken `%` sequence is reported with its line and column.',
      'What you enter is **not saved in this browser**, and this tool has no share link, because query strings often hold tokens. Only the switches are remembered.',
    ],
  },

  /**
   * Strings handed to the React islands as props.
   *
   * These are separate from the rest because they cross a serialization
   * boundary: an island receives plain data, never a function, so anything
   * variable here is a `{placeholder}` filled at runtime by `fill()`. Keeping
   * them in one object also means each page passes exactly one prop.
   */
  islands: {
    common: {
      load: 'Load',
      loadTitle: 'Read a local file — it is read on this machine, never uploaded',
      sample: 'Sample',
      sampleTitle: 'Load a sample document',
      clear: 'Clear',
      copy: 'Copy',
      copied: 'Copied',
      copyTitle: 'Copy to clipboard',
      download: 'Download',
      dropHere: 'Drop the stock here',
      path: 'path',
      pathCopied: 'copied',
      copyPathTitle: 'Copy path — {path}',
      validJson: 'Valid JSON',
      errorAt: 'Line {line}, column {column} — {message}',
      stats: '{objects} objects · {arrays} arrays · {keys} keys · depth {depth}',
      removeNulls: 'Drop nulls',
      removeNullsTitle:
        'Remove every object property whose value is null. Nulls inside arrays are left alone — removing one would shift every index after it. A repeated key keeps its nulls too.',
      nullsRemoved: p({ one: '{count} null dropped', other: '{count} nulls dropped' }),
      notStrict: 'Not strict JSON: {found}',
      comments: p({ one: '{count} comment', other: '{count} comments' }),
      trailingCommas: p({ one: '{count} trailing comma', other: '{count} trailing commas' }),
      commentsRemoved: p({ one: '{count} comment removed', other: '{count} comments removed' }),
      trailingCommasRemoved: p({ one: '{count} trailing comma removed', other: '{count} trailing commas removed' }),
      showMore: 'Show {count} more of {total}',
      tidy: 'Tidy',
      undoTidy: 'Undo tidy',
      alreadyTidy: 'Already tidy',
      tidyTitle: 'Re-indent this document. Only the spacing changes.',
      undoTidyTitle: 'Put the text back exactly as it was',
      tidyOnPaste: 'Tidy on paste',
      tidyOnPasteTitle: 'Re-indent a whole document when it is pasted, dropped or loaded. Typing is never changed.',
      tidied: 'Tidied',
      tidyRestored: 'Original text restored',
      notTidied: 'Not tidied. {reason}',
      tooDeep: 'Nested too deeply, or too large, to read here',
      repeats: p({ one: '{count} repeated key · most programs use only the last', other: '{count} repeated keys · most programs use only the last' }),
    },

    formatter: {
      inputTitle: 'Input',
      formattedTitle: 'Formatted',
      minifiedTitle: 'Minified',
      inputLabel: 'JSON input',
      outputLabel: 'Formatted JSON output',
      placeholder: '{\n  "paste": "your JSON here"\n}',
      idle: 'Paste or drop JSON to begin',
      indent: 'Indent',
      spaces: '{count} spaces',
      tab: 'Tab',
      sortKeys: 'Sort keys',
      sortKeysTitle: 'Sort object keys alphabetically',
      pretty: 'Pretty',
      minify: 'Minify',
      sameSize: 'same size',
      sizeDelta: '{delta} % scale shed',
      prettyFile: 'formatted.json',
      minifiedFile: 'minified.json',
    },

    viewer: {
      sourceTitle: 'Source',
      treeTitle: 'Tree',
      sourceLabel: 'JSON source',
      placeholder: '{\n  "paste": "the JSON you want to explore"\n}',
      idle: 'Paste or drop JSON to explore it',
      filter: 'Filter keys and values',
      filterAria: 'Filter the tree',
      expandAll: 'Expand all',
      expandAllTitle: 'Expand every node',
      collapse: 'Collapse',
      collapseTitle: 'Collapse back to the root',
      expand: 'Expand',
      treeAria: 'JSON tree',
      nothingYet: 'Nothing to show yet',
      matching: p({ one: '{count} matching node', other: '{count} matching nodes' }),
      rowsShown: '{count} rows shown',
      noFilterMatch: 'No keys or values match that filter.',
      emptyValid: 'The tree appears here as soon as the Source panel holds valid JSON.',
      emptyError: 'Fix the syntax error in the Source panel and the tree will appear here.',
    },

    share: {
      button: 'Share',
      buttonTitle: 'Make a link that contains this document',
      title: 'Share link',
      warning: 'The document is inside the link itself. Nothing is uploaded or stored. It is not encrypted: anyone who has the link can read it.',
      long: 'This link is very long. Some chat and email apps cut long links short.',
      tooLarge: 'This document is too large to fit in a link. Use Download and send the file instead.',
      close: 'Close',
      loaded: 'Loaded from a shared link',
      broken: 'That share link is damaged or incomplete',
      restore: 'Restore my content',
    },

    jsonShare: {
      linkTitle: 'Link',
      protect: 'Protect with a passphrase',
      readable: 'Anyone with the link can read this document.',
      keepApart: 'Send the passphrase separately from the link. If it is lost, nobody can recover it.',
      insecure: 'Passphrases only work on a secure (https) page.',
      passphrase: 'Passphrase',
      show: 'Show',
      hide: 'Hide',
      strength: 'Strength: {rating}',
      ratings: { poor: 'Poor', medium: 'Medium', strong: 'Strong' },
      expires: 'Expires',
      expiries: { never: 'Never', '1h': '1 hour', '1d': '1 day', '7d': '7 days', '30d': '30 days' },
      expiryNote: 'After this time, this page won’t open the link. The link itself isn’t deleted.',
      create: 'Create link',
      creating: 'Creating…',
      length: p({ one: '{count} character', other: '{count} characters' }),
      protected: 'Protected with a passphrase',
      expiresAt: 'Expires {date}',
      tooLarge: 'This document is too large for a link. Send it as a file instead.',
      sharedTitle: 'Shared document',
      makeNew: 'Make a new link',
      locked: 'This document is protected. Enter the passphrase to open it.',
      open: 'Open',
      opening: 'Opening…',
      wrong: 'That passphrase doesn’t open this link.',
      expired: 'This link expired on {date}. Ask the sender for a new one. If that date looks wrong, check the clock on this device.',
      damaged: 'This link is damaged or incomplete. Ask the sender to send it again.',
      file: 'shared.json',
    },

    validator: {
      documentTitle: 'Document',
      schemaTitle: 'JSON Schema',
      resultTitle: 'Result',
      documentLabel: 'JSON document to validate',
      placeholder: '{\n  "paste": "the JSON you want to check"\n}',
      schemaPlaceholder: '{\n  "type": "object",\n  "required": ["id"]\n}',
      broken: 'Broken',
      brokenTitle: 'Load a document with deliberate syntax errors',
      sampleValidTitle: 'Load a valid sample',
      useSchema: 'Check against a schema',
      useSchemaTitle: 'Also check the document against a JSON Schema',
      idle: 'Paste or drop JSON to validate it',
      checking: 'Checking…',
      invalidAt: 'Invalid JSON — line {line}, column {column}: {message}',
      schemaViolations: p({
        one: 'Valid JSON, but {count} schema violation',
        other: 'Valid JSON, but {count} schema violations',
      }),
      validAndMatches: 'Valid JSON and matches the schema',
      emptyBody: 'Paste a document into the Document panel. It is checked as you type, entirely in this tab.',
      firstProblem:
        'The parser stops at the first problem it hits. Fix this one and any errors further down the document will appear.',
      okSchema: 'The document is valid JSON and satisfies every rule in the schema.',
      okPlain: 'The document is valid JSON.',
      atLine: 'L{line}',
      makeStrict: 'Make strict',
      makeStrictTitle: 'Remove comments and trailing commas from the document',
      matchesSchema: 'Matches the schema',
      violationsOnly: p({ one: '{count} schema violation', other: '{count} schema violations' }),
      okPlainLoose: 'The document parses once comments and trailing commas are set aside.',
      okSchemaLoose: 'The data satisfies every rule in the schema, though the document is not strict JSON.',
      smartFix: 'Smart fix',
      smartFixTitle: 'Repair common syntax mistakes. You see every change before it is applied.',
      guess: 'guess',
      apply: 'Apply',
      cancel: 'Cancel',
      noFix: 'Couldn’t fix this automatically. Check line {line}, column {column}.',
      fixesFound: p({ one: '{count} fix proposed', other: '{count} fixes proposed' }),
      fixes: {
        quotes: 'Changed quotes to double quotes',
        key: 'Added quotes around the key {detail}',
        literal: 'Changed {detail}',
        escape: 'Escaped a line break or tab inside a string',
        backslash: 'Escaped a stray backslash',
        comma: 'Added a missing comma',
        colon: 'Added a missing colon',
        close: 'Added the missing {detail} at the end',
        nonfinite: 'Replaced {detail} with null',
        text: 'Put quotes around {detail}',
        number: 'Rewrote the number {detail}',
        extraComma: 'Removed an extra comma',
      },
      tidiedLines: 'Line numbers refer to the tidied text.',
      inexact: p({ one: '{count} number cannot be held exactly by JavaScript, so a rule about its value may give the wrong answer.', other: '{count} numbers cannot be held exactly by JavaScript, so rules about their value may give the wrong answer.' }),
    },

    fix: {
      outputTitle: 'Fixed',
      outputLabel: 'Fixed JSON output',
      changesTitle: 'Changes',
      changes: p({ one: 'Valid after {count} fix', other: 'Valid after {count} fixes' }),
      guesses: p({ one: '{count} guessed, check it', other: '{count} guessed, check them' }),
      stuck: 'Nothing was changed. The repair could not work out what was meant around that point. Correct it by hand and the repair runs again.',
      valid: 'This is already valid JSON. There was nothing to fix.',
      nothingElse: 'No syntax errors to fix.',
      emptyBody: 'Every fix is listed here with its line number. Anything that had to be guessed is marked.',
      file: 'fixed.json',
      tidyTitle: 'Re-indent the result. Your choice is saved. Layout changes are not in the list of changes.',
      undoTidyTitle: 'Show the result in its original layout. Your choice is saved. Layout changes are not in the list of changes.',
    },

    csv: {
      direction: 'Direction',
      delimiter: 'Delimiter',
      auto: 'Auto',
      autoFound: 'Auto: {name}',
      comma: 'Comma',
      semicolon: 'Semicolon',
      header: 'Header row',
      headerWriteTitle: 'Write the column names as the first row. A list of lists has none and is written as it is.',
      headerReadTitle: 'Read the first row as column names. Turn this off to get a list of lists.',
      types: 'Detect types',
      typesTitle: 'Turn a column into numbers, or true and false, when every filled cell in it is one and nothing would be lost. All other columns stay text.',
      guard: 'Escape formulas',
      guardTitle: 'Put an apostrophe before text that starts with =, +, - or @, so a spreadsheet does not run it as a formula. This changes those cells.',
      swap: 'Use result as input',
      swapTitle: 'Switch direction and convert the result back. This replaces the input.',
      inputLabel: 'CSV input',
      outputLabel: 'CSV output',
      jsonLabel: 'JSON output',
      placeholder: 'name,city\nAda,London',
      idle: 'Paste or drop CSV to begin',
      read: 'CSV read',
      rows: p({ one: '{count} row', other: '{count} rows' }),
      columns: p({ one: '{count} column', other: '{count} columns' }),
      notes: 'Notes on this conversion',
      nothing: 'There are no rows here to convert.',
      unclosed: 'Line {line}, column {column}: this quoted cell is never closed',
      tooLarge: 'This document is too large or too deeply nested to become a table.',
      undecodable: p({ one: '{count} character could not be read. The file is probably not UTF-8, so save it as UTF-8 and load it again.', other: '{count} characters could not be read. The file is probably not UTF-8, so save it as UTF-8 and load it again.' }),
      renamed: p({ one: '{count} column was given a new name, because its own was empty or taken: {list}', other: '{count} columns were given new names, because their own were empty or taken: {list}' }),
      ragged: p({ one: '{count} row has a different number of cells from the first row. Line: {list}', other: '{count} rows have a different number of cells from the first row. Lines: {list}' }),
      duplicates: p({ one: '{count} repeated key was found. Only its last value was kept.', other: '{count} repeated keys were found. Only the last value of each was kept.' }),
      mixed: p({ one: '{count} item is not an object. Its value is in a column of its own.', other: '{count} items are not objects. Their values are in a column of their own.' }),
      strayQuotes: p({ one: '{count} cell has text after its closing quote. The text was kept.', other: '{count} cells have text after their closing quote. The text was kept.' }),
      blankLines: p({ one: '{count} blank line was skipped.', other: '{count} blank lines were skipped.' }),
      formulas: p({ one: '{count} text cell starts like a formula, and a spreadsheet may run it. Turn on Escape formulas to prevent that.', other: '{count} text cells start like formulas, and a spreadsheet may run them. Turn on Escape formulas to prevent that.' }),
      guarded: p({ one: '{count} text cell that starts like a formula was given a leading apostrophe.', other: '{count} text cells that start like formulas were given a leading apostrophe.' }),
      file: 'converted',
    },

    typescript: {
      style: 'Declare as',
      interfaceTitle: 'Write each object as an interface',
      typeTitle: 'Write each object as a type alias',
      root: 'Root name',
      rootTitle: 'The name of the type for the whole document. It is turned into PascalCase.',
      export: 'Export',
      exportTitle: 'Put export before every declaration, so other files can import it.',
      outputLabel: 'TypeScript output',
      tooLarge: 'This document is too large or too deeply nested to describe with types.',
      types: p({ one: '{count} type', other: '{count} types' }),
    },

    encode: {
      encode: 'Encode',
      decode: 'Decode',
      encoded: 'Encoded',
      decoded: 'Decoded',
      working: 'Working…',
      held: 'Held in memory and not shown here. Clear it to type something instead.',
      pasted: 'Pasted text',
      preview: 'Showing the first {shown} of {total} characters. Copy and Download give you all of them.',
      notSaved: 'Your input is not saved in this browser. Reloading the page clears it.',
      tooLarge: 'This is larger than {size}, the most this tool can convert.',
      failed: 'This could not be converted. The file may have been moved or changed, or there is not enough memory.',
      encodedFile: 'encoded',
      decodedFile: 'decoded',
    },

    base64: {
      plainTitle: 'Text or file',
      urlSafe: 'URL-safe',
      urlSafeTitle: 'Use - and _ in place of + and /, so the result can go into a URL or a file name.',
      padding: 'Padding',
      paddingTitle: 'Fill the last group up with = signs. Some systems, such as JWT, leave them out.',
      wrap: '76 columns',
      wrapTitle: 'Start a new line after every 76 characters, as email does.',
      dataUri: 'Data URI',
      dataUriTitle: 'Write a file as a data: URI that can be used in HTML or CSS. Load a file first.',
      placeholderEncode: 'Type or paste text, or drop a file',
      placeholderDecode: 'Paste Base64 or a data: URI',
      idleEncode: 'Enter text or drop a file to begin',
      idleDecode: 'Paste Base64 to begin',
      badCharacter: 'Line {line}, column {column}: {character} is not a Base64 character',
      badLength: 'Line {line}, column {column}: one character is left over at the end. The input is probably cut off.',
      afterPadding: 'Line {line}, column {column}: there is more data after the = that marks the end',
      notBase64Uri: 'This data: URI is percent-encoded, not Base64. Decode the part after the comma with the URL tool.',
      binaryStatus: 'Not UTF-8 text',
      binary: 'The result is {size} of data that is not UTF-8 text, so it is not shown here.',
      looksLike: 'It looks like a {type} file.',
      downloadBytes: 'Download the file',
      replaced: p({ one: '{count} broken character could not be encoded and was replaced with �.', other: '{count} broken characters could not be encoded and were replaced with �.' }),
      fromDataUri: 'Read from a data: URI of type {type}.',
      fromPem: 'Read from a PEM block: {label}. The BEGIN and END lines were left out, and anything after them was ignored.',
      fromBasic: 'The word Basic in front was left out.',
      mixed: 'The input mixes the standard and the URL-safe alphabet. It was decoded, but may have been damaged.',
      strayBits: 'The last character holds bits that belong to no byte. They were ignored, but the end of the input may be damaged.',
      nulls: p({ one: 'The result contains {count} null byte. It may be a binary file or UTF-16 text. Download gives the exact bytes.', other: 'The result contains {count} null bytes. It may be a binary file or UTF-16 text. Download gives the exact bytes.' }),
    },

    url: {
      plainTitle: 'Text or URL',
      scope: 'What to convert',
      component: 'Component',
      full: 'Full URL',
      componentEncodeTitle: 'For one value inside a URL. Escapes everything that has a meaning in a URL, like encodeURIComponent.',
      fullEncodeTitle: 'For a whole URL. Leaves / ? & = # and similar characters alone, like encodeURI.',
      componentDecodeTitle: 'Decodes every escape, like decodeURIComponent.',
      fullDecodeTitle: 'Keeps escapes such as %2F and %26, so the URL still means the same, like decodeURI.',
      plus: '+ as space',
      plusTitle: 'Write or read a space as +, as HTML forms do. For a component only.',
      placeholderEncode: 'Type or paste text or a URL',
      placeholderDecode: 'Paste an encoded value or URL',
      idleEncode: 'Enter text or a URL to begin',
      idleDecode: 'Paste encoded text to begin',
      badPercent: 'Line {line}, column {column}: “{found}” is not a complete escape. A % needs two hexadecimal digits after it. A plain percent sign is written %25.',
      badUtf8: 'Line {line}, column {column}: the escape starting with {found} is not valid UTF-8. The text may have been encoded as Latin-1, or cut off.',
      badSurrogate: 'Line {line}, column {column}: {found} is half of a character and cannot be encoded',
      alreadyEncoded: p({ one: 'The input already contains {count} escape, and its % was encoded again as %25. If the input was encoded already, decode it instead.', other: 'The input already contains {count} escapes, and each % was encoded again as %25. If the input was encoded already, decode it instead.' }),
      breakdownTitle: 'Parts of this URL',
      address: 'Address',
      path: 'Path',
      fragment: 'Fragment',
      parameters: p({ one: '{count} parameter', other: '{count} parameters' }),
      formNote: 'A + is read as a space',
      noName: '(no name)',
      noValue: 'no value',
      empty: 'empty',
      unreadable: 'This has a broken % sequence and is shown as it was written.',
      notListed: p({ one: '{count} more parameter is not listed.', other: '{count} more parameters are not listed.' }),
    },

    diff: {
      firstTitle: 'JSON 1',
      secondTitle: 'JSON 2',
      firstLabel: 'First JSON document',
      secondLabel: 'Second JSON document',
      firstPlaceholder: '{\n  "paste": "the first document"\n}',
      secondPlaceholder: '{\n  "paste": "the second document"\n}',
      swap: 'Swap',
      swapTitle: 'Swap the two sides',
      tidyTitle: 'Re-indent both documents using the settings beside this button, and remove their comments and trailing commas',
      tidySideTitle: 'Re-indent this side using the settings above. Comments and trailing commas are removed, and so are nulls if you chose to drop them.',
      autoTidyTitle: 'When a whole document is pasted, dropped or loaded, re-indent it using the settings above and remove its comments and trailing commas. Typing is never changed.',
      foldSame: 'Fold same',
      foldSameTitle: 'Fold long runs of identical lines down to a single row',
      showAll: 'Show all',
      showAllTitle: 'Show every identical line instead of folding them away',
      prev: 'Previous difference',
      next: 'Next difference',
      prevTitle: 'Previous difference (Shift + F7)',
      nextTitle: 'Next difference (F7)',
      keyboardHint: 'F7 / Shift + F7 steps through the differences',
      applyRight: 'Copy into JSON 2',
      applyRightTitle: 'Copy this block into JSON 2',
      applyLeft: 'Copy into JSON 1',
      applyLeftTitle: 'Copy this block into JSON 1',
      onlyFirst: 'only in JSON 1',
      onlySecond: 'only in JSON 2',
      idle: 'Paste a document into each side — or press **Sample** to try it with a pair that differs in a few interesting ways. Both sides stay editable, and the arrows in the middle copy a block either way.',
      identicalBody:
        'The two documents are equivalent. Every value matches, and differences in key order, indentation and whitespace are ignored since none of them change what the JSON means.',
      formattingOnly: 'Same data, written down differently — the values all match, so what you see marked is formatting, comments, key order or the spelling of a number. Line the two sides up to clear it.',
      spellingOnly: 'The values all match. What is still marked is only spelled differently, like 1.50 and 1.5.',
      alignSides: 'Line them up',
      alignSidesTitle: 'Sort the keys of both documents, remove comments and trailing commas, and re-indent them',
      tallyTitle: '{kind} in the data itself, whatever the formatting says',
      kinds: {
        added: 'added',
        removed: 'removed',
        changed: 'changed',
        moved: 'moved',
      },
    },

    jwt: {
      tokenTitle: 'Token',
      tokenLabel: 'JSON Web Token to decode',
      placeholder: 'Paste a JSON Web Token — three parts, separated by dots',
      idle: 'Paste a token to read it',
      decoded: 'Decoded',

      /* The segment legend under the input. The three colours are the whole
         lesson: a JWT is three parts, and only the third one proves anything. */
      segHeader: 'Header',
      segPayload: 'Payload',
      segSignature: 'Signature',
      segChars: p({ one: '{count} char', other: '{count} chars' }),

      sampleTitle: 'Load a real, correctly signed sample token',
      expired: 'Expired',
      expiredTitle: 'Load a token whose expiry has already passed',

      /** Keyed by the fault codes in `lib/jwt/decode.ts`. */
      faults: {
        'not-a-token':
          'That is not a JSON Web Token. A JWT is three base64url parts joined by dots.',
        encrypted:
          'This is an encrypted token (a JWE — five parts, not three). Its contents cannot be read without the decryption key, by this or any other tool.',
        'too-few-parts':
          'A JWT has three parts joined by dots. This has fewer, so something is missing from it.',
        'too-many-parts': 'This has more dot-separated parts than a JWT or a JWE can have.',
        'bad-base64':
          'This part is not valid base64url, so it cannot be decoded. A truncated token is the usual cause.',
        'bad-json': 'This part decoded, but what came out is not JSON.',
        'not-an-object': "This part is JSON, but a token's header and payload must each be an object.",
      },

      headerTitle: 'Header',
      payloadTitle: 'Payload',
      headerLabel: 'Decoded header',
      payloadLabel: 'Decoded payload',
      algorithm: 'Algorithm',
      keyId: 'Key id',
      tokenType: 'Type',

      claimsTitle: 'Claims',
      registeredHeading: 'Registered claims',
      customHeading: 'Custom claims',
      noClaims: 'Paste a token into the Token panel and its claims are listed here, in plain words.',
      noCustomClaims: 'This token carries nothing beyond the registered claims.',
      noRegisteredClaims: 'This token carries none of the registered claims — not even an expiry.',

      /** The seven claims RFC 7519 registers, named for people who are not reading the RFC. */
      claimNames: {
        iss: 'Issuer',
        sub: 'Subject',
        aud: 'Audience',
        exp: 'Expires',
        nbf: 'Not before',
        iat: 'Issued',
        jti: 'Token id',
      },
      claimHints: {
        iss: 'Who issued this token',
        sub: 'Who or what it is about',
        aud: 'Who is meant to accept it',
        exp: 'After this moment it must be rejected',
        nbf: 'Before this moment it must be rejected',
        iat: 'When it was issued',
        jti: 'Its unique id, used for revocation',
      },

      windowExpired: 'Expired',
      windowNotYet: 'Not valid yet',
      windowValid: 'Inside its validity window',
      windowUnbounded: 'No expiry set — this token never stops being accepted',

      signatureTitle: 'Signature',
      /* The single most useful sentence on the page: it is the misconception
         that puts secrets in tokens and trusts unverified claims. */
      decodeNotVerify:
        'A JWT is **encoded, not encrypted** — anyone holding this token can read everything above without a key. Only a signature check tells you it is genuine and unaltered.',
      verify: 'Check the signature',
      verifyTitle: 'Check the signature against a key, here in this tab',
      secretLabel: 'Shared secret',
      secretPlaceholder: 'The secret this token was signed with',
      keyLabel: 'Public key',
      keyPlaceholder: 'A PEM public key, a single JWK, or a whole JWKS',
      keyAria: 'Verification key',
      base64Secret: 'Secret is base64url',
      base64SecretTitle: 'Decode the secret from base64url before using it as key material',
      /* The token above is restored on refresh. This must not be, and saying
         so is the point. */
      keyNeverStored:
        'The key is used and dropped — never saved in this browser, never sent anywhere.',
      sampleSecretHint: 'The sample token is signed with `{secret}`.',
      checking: 'Checking…',
      notChecked: 'Not checked',

      /** Keyed by the statuses in `lib/jwt/verify.ts`. */
      verdicts: {
        valid: 'Signature verified',
        invalid: 'Signature does not match that key',
        unsecured:
          'Unsecured token — its `alg` is `none`, so it carries no signature and proves nothing. Most libraries reject these outright.',
        unsupported: '{algorithm} is not an algorithm this tool can check.',
        'bad-key':
          'That key could not be read. Use a PEM block beginning `BEGIN PUBLIC KEY`, a JWK, or a JWKS.',
        'no-key': 'Enter a key and the signature is checked as you type.',
        'no-signature': 'This token has no signature part, so there is nothing to check.',
        'kid-mismatch':
          "No key in that set matches this token's `kid`, so there is nothing to check it against.",
        error: 'The signature could not be checked in this browser.',
      },
    },

    jwtEncoder: {
      headerTitle: 'Header',
      payloadTitle: 'Payload',
      tokenTitle: 'Signed token',
      headerLabel: 'JWT header as JSON',
      payloadLabel: 'JWT payload as JSON',
      tokenLabel: 'The signed token',
      headerPlaceholder: '{\n  "kid": "your-key-id"\n}',
      payloadPlaceholder: '{\n  "sub": "user_123",\n  "name": "Ada Lovelace"\n}',

      algorithm: 'Algorithm',
      algorithmTitle: 'How this token will be signed — also written into the header',
      /* `alg: none` is in the list because it is in the specification, and
         because the way you test that a verifier rejects one is to have one. */
      unsecured: 'none — unsigned',
      unsecuredWarning:
        'This is an **unsecured token**: `alg` is `none`, it carries no signature, and it proves nothing. Most libraries reject these outright. Useful only for testing that yours does.',

      signingTitle: 'Signing key',
      secretLabel: 'Shared secret',
      secretPlaceholder: 'The secret to sign this token with',
      keyLabel: 'Private key',
      keyPlaceholder: 'A PKCS#8 private key, or a private JWK',
      keyAria: 'Signing key',
      base64Secret: 'Secret is base64url',
      base64SecretTitle: 'Decode the secret from base64url before using it as key material',
      keyNeverStored:
        'The key is used and dropped — never saved in this browser, never sent anywhere.',
      keyIsDangerous:
        'A signing key mints tokens your systems will accept. For a production key, prefer your own environment.',
      allowWeak: 'Allow a short secret',
      allowWeakTitle:
        'Sign even when the secret is shorter than RFC 7518 requires — for reproducing a weak token',
      sampleSecretHint: 'The sample signs with `{secret}`.',

      claimsTitle: 'Time claims',
      stamp: 'Stamp',
      stampTitle: 'Write iat, exp and nbf into the payload from this moment',
      expiresIn: 'Expires in',
      includeNotBefore: 'Also set nbf',
      includeNotBeforeTitle: 'Add a not-before claim, set to now',
      expiryPresets: {
        '15m': '15 minutes',
        '1h': '1 hour',
        '24h': '24 hours',
        '7d': '7 days',
        '30d': '30 days',
      },
      stamped: 'Stamped iat and exp into the payload',

      segHeader: 'Header',
      segPayload: 'Payload',
      segSignature: 'Signature',
      segChars: p({ one: '{count} char', other: '{count} chars' }),

      idle: 'Write a payload and choose a key to mint a token',
      signing: 'Signing…',
      signed: 'Token signed',
      signedUnsecured: 'Unsecured token built — it carries no signature',
      tokenFile: 'token.jwt',
      emptyToken:
        'The signed token appears here. Nothing is uploaded to produce it — the signature is computed by this browser.',

      /** Keyed by the fault codes in `lib/jwt/encode.ts`. */
      faults: {
        'bad-header-json': 'The header is not valid JSON, so there is nothing to encode yet.',
        'bad-payload-json': 'The payload is not valid JSON, so there is nothing to encode yet.',
        'header-not-object': 'A token header must be a JSON object, not an array or a bare value.',
        'payload-not-object':
          'A token payload must be a JSON object, not an array or a bare value.',
        unsupported: 'That is not an algorithm this tool can sign with.',
        'no-key': 'Enter a key and the token is signed as you type.',
        'bad-key':
          'That key could not be read. Use a PEM block beginning `BEGIN PRIVATE KEY`, or a private JWK — the one carrying a `d` value.',
        'weak-secret':
          '{algorithm} requires a secret of at least {required} bytes; this one is {actual}. A shorter secret can be brute-forced offline. Turn on **Allow a short secret** to sign anyway.',
        error: 'The token could not be signed in this browser.',
      },
    },

    counter: {
      inputTitle: 'Text',
      inputLabel: 'Text to count',
      placeholder: 'Paste or type the text you want to measure…',
      idle: 'Paste or type text to count it',
      counting: 'Counting…',

      countsTitle: 'Counts',
      words: 'Words',
      characters: 'Characters',
      charactersNoSpaces: 'Without spaces',
      sentences: 'Sentences',
      paragraphs: 'Paragraphs',
      lines: 'Lines',
      bytes: 'UTF-8 bytes',

      timeTitle: 'Time to read',
      readingTime: 'Reading',
      speakingTime: 'Speaking aloud',
      underAMinute: 'under a minute',
      minutesAndSeconds: '{minutes} min {seconds} s',
      justSeconds: '{seconds} s',

      averagesTitle: 'Averages',
      averageWordLength: 'Word length',
      averageSentenceLength: 'Words per sentence',
      longestWord: 'Longest word',
      charsUnit: p({ one: '{count} char', other: '{count} chars' }),
      wordsUnit: p({ one: '{count} word', other: '{count} words' }),

      limitsTitle: 'Limits',
      limitNames: {
        tweet: 'Post (X)',
        sms: 'SMS',
        'page-title': 'Page title',
        'meta-description': 'Meta description',
      },
      remaining: '{count} left',
      over: '{count} over',
      limitsNote: 'The two SEO limits are approximations — search engines truncate on width.',

      frequencyTitle: 'Most used words',
      frequencyEmpty: 'The words you use most appear here once there is text to count.',
      frequencyCount: p({ one: '{count} time', other: '{count} times' }),

      emptyBody:
        'Paste text into the panel on the left. Every count updates as you type, entirely in this tab.',
      /* Shown when the browser has no Intl.Segmenter. Saying so is better than
         quietly reporting a worse number as though it were the real one. */
      impreciseNotice:
        'This browser has no Unicode text segmentation, so words are counted by splitting on spaces. The figure will be wrong for Chinese, Japanese and Korean.',
      cjkNotice:
        'Counted as CJK: words are segmented rather than split on spaces, and reading time is measured in characters per minute.',
    },

    textFormatter: {
      inputTitle: 'Input',
      outputTitle: 'Formatted',
      optionsTitle: 'What to fix',
      inputLabel: 'Text to format',
      outputLabel: 'Formatted text',
      placeholder: 'Paste the text you want to tidy up…',
      idle: 'Paste text and choose what to fix',
      formatting: 'Formatting…',

      whitespaceHeading: 'Whitespace',
      trimLineEnds: 'Trailing spaces',
      trimLineEndsTitle: 'Remove spaces and tabs at the end of every line',
      collapseSpaces: 'Repeated spaces',
      collapseSpacesTitle: 'Collapse runs of spaces or tabs into one, keeping indentation',
      collapseBlankLines: 'Extra blank lines',
      collapseBlankLinesTitle: 'Collapse two or more blank lines into one',
      removeBlankLines: 'All blank lines',
      removeBlankLinesTitle: 'Remove every blank line',
      trimDocument: 'Leading and trailing',
      trimDocumentTitle: 'Trim whitespace from the start and end of the whole document',
      tabsToSpaces: 'Tabs to spaces',
      tabsToSpacesTitle: 'Replace every tab with two spaces',

      linesHeading: 'Lines',
      removeDuplicateLines: 'Duplicate lines',
      removeDuplicateLinesTitle: 'Keep the first occurrence of each line; blank lines are kept',
      sortLines: 'Sort',
      sortModes: {
        none: 'Do not sort',
        asc: 'A to Z',
        desc: 'Z to A',
      },

      caseHeading: 'Case',
      caseModes: {
        none: 'Leave as is',
        lower: 'lowercase',
        upper: 'UPPERCASE',
        title: 'Title Case',
        sentence: 'Sentence case',
      },

      writingHeading: 'Punctuation',
      fixRepeatedWords: 'Repeated words',
      fixRepeatedWordsTitle: 'Collapse an accidentally doubled word, such as “the the”',
      spaceAfterPunctuation: 'Space after punctuation',
      spaceAfterPunctuationTitle:
        'Add the missing space after a comma or full stop — never inside numbers, URLs or e.g.',
      removeSpaceBeforePunctuation: 'Space before punctuation',
      removeSpaceBeforePunctuationTitle: 'Remove a space left before a comma, full stop or colon',
      smartQuotes: 'Curly quotes',
      smartQuotesTitle: 'Turn straight quotes into typographic ones; code in backticks is skipped',


      changesTitle: 'What changed',
      noChanges: 'Nothing needed changing.',
      nothingEnabled: 'Turn on at least one option and the result appears here.',
      replaceInput: 'Replace input',
      replaceInputTitle: 'Put the result back in the input so you can run another pass',
      /* Just "Reset": the options column is 15rem, and "Reset options" pushed
         the panel heading onto its own row. */
      reset: 'Reset',
      resetTitle: 'Return every switch to its default',
      outputFile: 'formatted.txt',
      emptyBody:
        'The tidied text appears here. Nothing is uploaded — every transform runs in this tab.',
    },
  },
};

/**
 * Deliberately not `as const`: the literal types that would produce cannot be
 * satisfied by a translation, since `'Skip to content'` is not assignable to
 * `'Ir al contenido'`. Widened to `string` and `string[]`, this is exactly the
 * shape contract every locale has to meet.
 */
export type UIStrings = typeof en;

/** What an island receives. One prop, plain data, no functions. */
export type IslandStrings = UIStrings['islands'];
