/**
 * The tool registry — the single source of truth for UtilDock.
 *
 * Drives the homepage grid, header nav, footer, 404, the "related tools" rail
 * and per-page JSON-LD. Adding a tool means an entry here, a page under
 * src/pages/, and a component under src/components/tools/. Nothing else.
 */

export type ToolStatus = 'live' | 'planned';

export type CategoryId = 'json' | 'jwt' | 'text' | 'encode';

export interface Category {
  id: CategoryId;
  name: string;
  /** Path of the category hub page, or undefined until one exists. */
  href?: string;
  /** Shown on the homepage above the group of tools. */
  blurb: string;
}

export interface Tool {
  id: string;
  /** Path relative to the site root, e.g. "/json/viewer". */
  href: string;
  category: CategoryId;
  name: string;
  /** One short line, used on cards and in the nav. */
  tagline: string;
  /**
   * What the tool actually does, as a spec plate — three or four capabilities,
   * each two or three words. Rendered on the tool row beneath the tagline.
   *
   * A tagline says which tool this is; these say whether it does the specific
   * thing the visitor came for, which is the question a directory has to answer
   * before the click. They are also, not by accident, the terms people search.
   */
  does: string[];
  /** <meta name="description">. Keep under ~155 chars or Google truncates it. */
  description: string;
  /** Page <title> without the site suffix. Keep under ~49 chars for the same reason. */
  title: string;
  /** The opening paragraph of the page's prose. Longer than the meta description. */
  overview?: string;
  /** Rendered as a visible Q&A block and as FAQPage structured data. */
  faqs?: Faq[];
  keywords: string[];
  icon: IconName;
  status: ToolStatus;
}

export interface Faq {
  q: string;
  a: string;
}

export type IconName =
  | 'tree'
  | 'check-shield'
  | 'diff'
  | 'mend'
  | 'table'
  | 'types'
  | 'link'
  | 'braces'
  | 'key'
  | 'key-stamp'
  | 'ruler'
  | 'plane'
  | 'base64'
  | 'percent'
  | 'convert';

export const CATEGORIES: Category[] = [
  {
    id: 'json',
    name: 'JSON',
    href: '/json',
    blurb: 'Read, check, fix, compare and reshape JSON without leaving the page.',
  },
  {
    id: 'jwt',
    name: 'JWT',
    href: '/jwt',
    blurb: 'Read what a token is claiming, and check that it was really signed.',
  },
  {
    id: 'text',
    name: 'Text',
    href: '/text',
    blurb: 'Measure a piece of writing, and dress it down to something tidy.',
  },
  {
    id: 'encode',
    name: 'Encode',
    href: '/encode',
    blurb: 'Turn text, files and URLs into a safe form for sending, and read them back.',
  },
];

export const TOOLS: Tool[] = [
  {
    id: 'json-formatter',
    href: '/json/formatter',
    category: 'json',
    name: 'JSON Formatter',
    tagline: 'Pretty-print an unreadable response, or minify it',
    does: ['Pretty-print', 'Minify to one line', 'Sort keys', 'Indent 2 / 4 / tab'],
    title: 'JSON Formatter — pretty-print and minify',
    description:
      'Free online JSON formatter and minifier. Pretty-print with any indentation, compact to one line, or sort keys alphabetically. Runs in your browser.',
    overview:
      'A JSON formatter and minifier in one. Pretty-print with two, three or four spaces or tabs, compact the document back to a single line, or sort every object’s keys alphabetically so two files diff cleanly in version control. The result updates as you type, and the document is never uploaded.',
    faqs: [
      {
        q: 'What is the difference between formatting and minifying JSON?',
        a: 'Formatting adds indentation and line breaks so the structure is readable. Minifying strips every byte of optional whitespace, which is what you want before putting JSON in an environment variable, a URL or over the wire. Both produce the same data.',
      },
      {
        q: 'Why would I sort the keys?',
        a: 'Two documents that describe the same thing but list their keys in a different order produce a noisy text diff. Sorting keys alphabetically puts them in the same order in both, so moved keys no longer hide the real changes in version control.',
      },
      {
        q: 'Can it handle very large files?',
        a: 'Yes. Parsing and formatting run in a Web Worker, so multi-megabyte documents reformat without the page going unresponsive while you type.',
      },
      {
        q: 'Is my JSON uploaded to a server?',
        a: 'Never. The formatter is JavaScript running in your own tab and there is no backend to send anything to. It keeps working with the network disconnected.',
      },
    ],
    keywords: [
      'json formatter',
      'json beautifier',
      'json minifier',
      'format json online',
      'pretty print json',
      'free json formatter no ads',
      'format json without uploading',
    ],
    icon: 'braces',
    status: 'live',
  },
  {
    id: 'json-viewer',
    href: '/json/viewer',
    category: 'json',
    name: 'JSON Viewer',
    tagline: 'Explore a payload too big to scroll through',
    does: ['Collapsible tree', 'Search keys and values', 'Copy any path', 'Handles 100k+ nodes'],
    title: 'JSON Viewer — collapsible tree with search',
    description:
      'Free online JSON viewer. Explore any document as a collapsible, colour-coded tree, search keys and values, and copy paths. Runs entirely in your browser.',
    overview:
      'A JSON viewer that turns a wall of text into a structure you can read. Paste an API response, a config file or a log line and explore it as a collapsible tree — colour-coded by type, searchable by key or value, with every path one click from your clipboard. Nothing is uploaded: the document is parsed in this tab.',
    faqs: [
      {
        q: 'Is it safe to paste production data into this JSON viewer?',
        a: 'Yes. The document never leaves your browser. There is no upload, no server-side parsing and no request that carries your data — you can disconnect from the network and the viewer still works. Open your browser’s Network panel while you use it and you will see nothing from the editor sent anywhere.',
      },
      {
        q: 'How large a JSON file can it open?',
        a: 'Multi-megabyte documents are fine. Parsing runs in a Web Worker so the page never freezes, and only the tree rows currently on screen are rendered, so documents with hundreds of thousands of nodes stay smooth to scroll.',
      },
      {
        q: 'How do I copy the path to a value?',
        a: 'Hover any row and click the path button. You get the full path to that value, ready to paste into your code or a jq expression.',
      },
      {
        q: 'Does it cost anything or need an account?',
        a: 'No. Every tool on UtilDock is free, has no ads, no sign-up and no usage limit.',
      },
    ],
    keywords: [
      'json viewer',
      'json tree viewer',
      'json explorer',
      'json beautifier online',
      'online json viewer',
      'view large json file online',
    ],
    icon: 'tree',
    status: 'live',
  },
  {
    id: 'json-validator',
    href: '/json/validator',
    category: 'json',
    name: 'JSON Validator',
    tagline: 'Find the exact line something is rejecting',
    does: ['Exact line and column', 'JSON Schema 2020-12 / 2019-09 / 07', 'Jump to each error'],
    title: 'JSON Validator — syntax and schema errors',
    description:
      'Free online JSON validator. Get the exact line and column of any syntax error and check your document against a JSON Schema. Runs entirely in your browser.',
    overview:
      'A JSON validator that tells you where the problem is, not just that there is one. Every syntax error is reported with its exact line and column and underlined in the editor. Turn on schema checking and the shape of your data is validated too, against JSON Schema draft 2020-12, 2019-09 or 07. Both the document and the schema stay in this tab.',
    faqs: [
      {
        q: 'Why is my JSON invalid when it looks correct?',
        a: 'The usual causes are keys or strings wrapped in single quotes instead of double, an unquoted key, a missing comma, or an unescaped newline or backslash inside a string. The validator points at the exact line and column so you can see which one it is.',
      },
      {
        q: 'Which JSON Schema drafts are supported?',
        a: 'Drafts 2020-12, 2019-09 and 07, including the standard format keywords such as date-time, email and uri. Every violation is listed with its path, and clicking one jumps to it in the document.',
      },
      {
        q: 'Is my data or schema sent anywhere?',
        a: 'No. Validation runs as JavaScript in your own tab, so a production payload or an internal schema never leaves your machine. There is no server that could receive it.',
      },
      {
        q: 'Can it validate JSON Lines or JSON with comments?',
        a: 'Comments and trailing commas: yes. The document is checked, you are told it is not strict JSON, and one button removes them. JSON Lines is not supported yet.',
      },
    ],
    keywords: [
      'json validator',
      'json syntax checker',
      'json schema validator',
      'validate json online',
      'online json validator free',
      'json schema validator online',
    ],
    icon: 'check-shield',
    status: 'live',
  },
  {
    id: 'json-fix',
    href: '/json/fix',
    category: 'json',
    name: 'Fix JSON',
    tagline: 'Repair broken JSON, and see every change',
    does: ['Quotes and commas', 'Unquoted keys', 'Python literals', 'Every change listed'],
    title: 'Fix JSON — repair invalid JSON online',
    description:
      'Free online JSON repair. Fixes quotes, commas, unquoted keys and missing closing brackets, and lists every change. Runs entirely in your browser.',
    overview:
      'A JSON repair tool that shows its work. Paste a document that will not parse and the fixed version appears beside it, with a list of every change, the line it was made on, and a mark on anything that had to be guessed. If the document cannot be followed, nothing is changed and you are told where it went wrong. The repair runs in this tab, so the document is never uploaded.',
    faqs: [
      {
        q: 'What kinds of broken JSON can it fix?',
        a: 'Single or curly quotes, unquoted keys and text, missing commas and colons, doubled commas, and Python’s True, False and None. It also escapes line breaks, tabs and stray backslashes inside strings, rewrites numbers such as .5 or +1, turns NaN, Infinity and undefined into null, and closes brackets left open at the end of the document.',
      },
      {
        q: 'What can it not fix?',
        a: 'Usually a missing quote mark, a key with no value, brackets that do not match, or anything outside the document itself, such as a Markdown fence, a function call around it or a second JSON value after it. In those cases it changes nothing and gives the line and column where it stopped.',
      },
      {
        q: 'Can I trust the repaired JSON?',
        a: 'The result always parses, but that does not prove it says what the author meant. Changes that rest on an assumption are marked as guesses, so check those first. Two mistakes are easy to miss: unescaped quotes inside a string can be read as the start of a new key, and a Windows path such as C:\\temp already contains a legal escape, \\t, so it stays a tab.',
      },
      {
        q: 'What happens to comments and trailing commas?',
        a: 'They are removed from the result and counted, because strict JSON allows neither. Turn off “Make strict” to keep them, for example in a tsconfig.json.',
      },
      {
        q: 'Is my JSON uploaded to be repaired?',
        a: 'No. The repair is a set of fixed rules in JavaScript running in your own tab. No server and no AI model is involved, and it works with the network disconnected.',
      },
    ],
    keywords: [
      'fix json',
      'json repair',
      'fix invalid json',
      'json fixer',
      'repair json online',
      'fix broken json',
      'fix json without uploading',
    ],
    icon: 'mend',
    status: 'live',
  },
  {
    id: 'json-diff',
    href: '/json/diff',
    category: 'json',
    name: 'JSON Comparator',
    tagline: 'See what actually changed between two documents',
    does: ['Structural diff', 'Ignores key order', 'Matches array items by id', 'Side-by-side'],
    title: 'JSON Diff — compare two documents visually',
    description:
      'Free online JSON diff. Compare two documents side by side with colour-coded additions, removals and changed values. Runs entirely in your browser.',
    overview:
      'A JSON comparator you can edit inside. The two documents sit side by side as live editors with the difference drawn between them — red marks what only JSON 1 has, green what only JSON 2 has, and the arrows in the seam copy a block either way, so you can reconcile the pair as you read it. Neither side is the baseline. And because the verdict is structural rather than textual, reordered keys and different indentation are never counted as changes.',
    faqs: [
      {
        q: 'What is the difference between a JSON diff and a text diff?',
        a: 'A text diff compares characters, so reformatting a file or reordering its keys shows up as hundreds of changes. This tool parses both documents first and compares values, so only differences that change what the JSON means are reported.',
      },
      {
        q: 'How are arrays compared?',
        a: 'Elements are matched by identity where one exists — an id, key, uuid or name field. Inserting an element at the start therefore reports one addition instead of rewriting every element after it, and elements that only moved are reported as moves.',
      },
      {
        q: 'Does key order or formatting affect the result?',
        a: 'No. Key order, indentation and trailing whitespace are ignored. Two documents that differ only in formatting compare as identical.',
      },
      {
        q: 'Are the two documents uploaded anywhere?',
        a: 'No. Both are parsed and compared in a Web Worker inside this tab. Nothing is sent to a server, which matters when you are diffing two production payloads.',
      },
    ],
    keywords: [
      'json diff',
      'compare json',
      'json comparator',
      'json difference online',
      'compare two json files',
      'json diff online free',
    ],
    icon: 'diff',
    status: 'live',
  },
  {
    id: 'json-csv',
    href: '/json/csv',
    category: 'json',
    name: 'JSON CSV Converter',
    tagline: 'Turn JSON into CSV, or CSV into JSON',
    does: ['Both directions', 'Nested objects flattened', 'Exact numbers', 'Comma, semicolon or tab'],
    title: 'JSON to CSV converter, and CSV to JSON',
    description:
      'Free online JSON to CSV and CSV to JSON converter. Flattens nested objects and keeps long numbers and leading zeros exact. Runs entirely in your browser.',
    overview:
      'A converter that works both ways and does not quietly change your data. JSON becomes a table with one row per object, and a CSV file becomes a list of objects. Long ids keep every digit, leading zeros stay, and whatever had to be renamed or skipped is listed with the result. The conversion runs in this tab, so the document is never uploaded.',
    faqs: [
      {
        q: 'How is nested JSON turned into CSV?',
        a: 'Nested objects are flattened into dotted columns, so {"customer": {"city": "Paris"}} becomes a column named customer.city. A list inside a row is written as JSON in one cell. Every key found in any object gets a column, in the order the keys first appear.',
      },
      {
        q: 'Will it change long numbers or leading zeros?',
        a: 'No. Numbers from JSON are copied digit for digit. From CSV, a column becomes numbers only if every filled cell in it is a number that can be written back exactly the same. A column with 007, +91, 1.50, 1e5 or an integer too large for JavaScript stays text. You can also turn type detection off.',
      },
      {
        q: 'What is lost in the conversion?',
        a: 'CSV cannot say what type a value has. Null, an empty string and a missing key all become an empty cell, and the text "5" looks the same as the number 5. Going back to JSON, dotted columns stay as flat keys such as customer.city, and lists stay as text.',
      },
      {
        q: 'What happens to an untidy CSV file?',
        a: 'Rows that are too short leave out the missing keys, and extra cells get columns of their own. Duplicate or empty column names are given new ones, and blank lines are skipped. All of it is reported above the result. A quoted cell that is never closed is an error, shown with its line and column.',
      },
      {
        q: 'Is the CSV safe to open in Excel or another spreadsheet?',
        a: 'A cell that starts with =, +, - or @ can run as a formula. The converter tells you when it finds text like that, and Escape formulas puts an apostrophe in front of it. Excel also rounds numbers beyond 15 digits and drops leading zeros when it opens a CSV file directly. To avoid that, import the file, choose UTF-8, and set those columns to text.',
      },
      {
        q: 'Is my data uploaded?',
        a: 'No. The conversion is JavaScript running in a Web Worker in your own tab. No server is involved, and it works with the network disconnected.',
      },
    ],
    keywords: [
      'json to csv',
      'csv to json',
      'json to csv converter',
      'convert json to csv online',
      'csv to json converter',
      'nested json to csv',
      'json to csv without uploading',
    ],
    icon: 'table',
    status: 'live',
  },
  {
    id: 'json-typescript',
    href: '/json/typescript',
    category: 'json',
    name: 'JSON to TypeScript',
    tagline: 'Turn a JSON document into TypeScript types',
    does: ['Interfaces or types', 'Optional keys', 'Unions and null', 'Shared shapes named once'],
    title: 'JSON to TypeScript — generate interfaces',
    description:
      'Free online JSON to TypeScript converter. Generates interfaces or types with optional keys, unions and readable names. Runs entirely in your browser.',
    overview:
      'Paste a JSON document, such as an API response, and get TypeScript declarations for it as you type. Every nested object gets a named type, objects in a list are merged into one, and a key that only some of them have is marked optional. The types say what the document shows and nothing more. They are generated in this tab, so the document is never uploaded.',
    faqs: [
      {
        q: 'How does it decide that a key is optional?',
        a: 'By comparing objects found in the same place, such as the items of a list. If at least one of them lacks a key that another has, the key gets a question mark. With only one object there is nothing to compare, so every key is required. A longer sample gives better types.',
      },
      {
        q: 'What happens with null, empty lists and empty objects?',
        a: 'A value that is sometimes null becomes a union such as string | null, and one that is only ever null is typed null. An empty list becomes unknown[] and an empty object Record<string, unknown>, because the document does not say what they would hold. Fill those in by hand, or paste an example that has them.',
      },
      {
        q: 'How are the types named?',
        a: 'After the key they were found under, in PascalCase, with the items of a list in the singular where that can be worked out from English rules: endpoints holds an Endpoint. Two objects with the same keys and types share one declaration, so billingAddress and shippingAddress both become Address. A name that is taken, or that TypeScript already uses, such as Date or Record, gets the parent’s name in front or a number behind.',
      },
      {
        q: 'What can the types not tell me?',
        a: 'Anything one document does not show. Dates are strings in JSON and stay string, a status field becomes string rather than a list of allowed values, and an object used as a lookup table is written out key by key instead of as a Record. The types also check nothing while your program runs. To check documents, use a JSON Schema and the validator.',
      },
      {
        q: 'Should I choose interface or type?',
        a: 'For describing JSON they work almost the same. An interface can be extended and gives slightly clearer error messages. A type alias cannot be reopened elsewhere by accident, and it can be passed where a Record<string, unknown> is expected. If your project already uses one of them, choose that.',
      },
      {
        q: 'Is my JSON uploaded?',
        a: 'No. The types are generated by JavaScript running in a Web Worker in your own tab. No server and no AI model is involved, and it works with the network disconnected.',
      },
    ],
    keywords: [
      'json to typescript',
      'json to typescript interface',
      'json to ts',
      'convert json to typescript online',
      'generate typescript types from json',
      'json to interface',
      'json to typescript without uploading',
    ],
    icon: 'types',
    status: 'live',
  },
  {
    id: 'json-share',
    href: '/json/share',
    category: 'json',
    name: 'Share JSON',
    tagline: 'Turn JSON into a link, with an optional passphrase',
    does: ['Nothing uploaded', 'Optional passphrase', 'Optional expiry', 'Works offline'],
    title: 'Share JSON — send a document as a link',
    description:
      'Share JSON as a link, free and with no upload. Add a passphrase and an expiry date if you need them. Runs entirely in your browser.',
    overview:
      'Paste your JSON, press Create link and send the link to whoever needs it. The document travels inside the link itself, so nothing is uploaded. If it is private, add a passphrase, and an expiry date if you want one.',
    faqs: [
      {
        q: 'Is my JSON stored on a server?',
        a: 'No. The document is packed into the link itself, and the reader’s browser unpacks it from there. It never reaches us, so we have nothing to store. You can turn off your internet connection and still create a link.',
      },
      {
        q: 'What does the passphrase do?',
        a: 'It locks the document before it goes into the link, and the reader has to type the same passphrase to see it. Without one, anyone who gets the link can read the document. Someone who has the link can keep guessing, so a longer passphrase is safer: three or four unrelated words work well.',
      },
      {
        q: 'What happens when a link expires?',
        a: 'This page stops opening it, even with the right passphrase. The link isn’t deleted, and the date is checked against the clock on the reader’s device, so a determined person who knows the passphrase could get around it. If you shared a password or a key, change it afterwards.',
      },
      {
        q: 'Can I cancel a link after sending it?',
        a: 'No. We don’t have a copy, so there is nothing for us to switch off. Anyone who opens the document can also copy it. If you may want a link to stop working later, set an expiry date before you create it.',
      },
      {
        q: 'Does this page save my JSON?',
        a: 'What you type is kept in this browser, so a refresh doesn’t lose it. Press Clear to remove it. This page forgets a link you open when you close the tab, and it never saves passphrases. Your browser’s history may still keep the link, though. If the link has no passphrase, anyone using this browser could open it again, so delete it from your history on a shared computer.',
      },
    ],
    keywords: [
      'share json',
      'share json online',
      'json share link',
      'send json as a link',
      'password protect json',
      'encrypted json link',
      'share json without uploading',
    ],
    icon: 'link',
    status: 'live',
  },
  {
    id: 'jwt-decoder',
    href: '/jwt/decoder',
    category: 'jwt',
    name: 'JWT Decoder',
    tagline: 'Read a token’s claims, and prove its signature',
    does: [
      'Header and payload',
      'Expiry in plain words',
      'Signature check',
      'Secret or public key',
    ],
    title: 'JWT Decoder — decode and verify a token',
    description:
      'Free online JWT decoder. Read a JSON Web Token’s header, payload and expiry, and verify its signature. Token and key never leave your browser.',
    overview:
      'A JWT decoder that splits a token into its three parts, decodes the header and payload, and lists every claim in plain words — with expiry, not-before and issued-at shown as real dates rather than epoch seconds. Access tokens and ID tokens from an OAuth 2.0 or OpenID Connect provider are JWTs too, so they read here exactly the same way. It also verifies the signature: paste the shared secret for an HS algorithm or a public key for RS, PS or ES, and the check runs on your browser’s own WebCrypto. Neither the token nor the key is ever uploaded, and the key is never even saved to this browser.',
    faqs: [
      {
        q: 'Is it safe to paste a real JWT into this decoder?',
        a: 'Yes. The token is decoded by JavaScript in your own tab and there is no backend to send it to — disconnect from the network and the decoder still works. That matters more for JWTs than for most data: a token is a live credential, and pasting one into a site that posts it to a server hands over whatever it grants.',
      },
      {
        q: 'Can it decode an access token, an ID token or a bearer token?',
        a: 'Usually, yes — those names say what a token is for, not how it is built. OAuth 2.0 and OpenID Connect define no format of their own, so the access token and ID token most providers issue are ordinary JWTs and decode here like any other. A Bearer prefix copied along with it out of an Authorization header is stripped for you, as are wrapping quotes and stray line breaks. Refresh tokens are the common exception — see the next question.',
      },
      {
        q: 'My access token will not decode. What is wrong?',
        a: 'It is most likely an opaque token rather than a JWT. Nothing in OAuth 2.0 requires an access token to be readable by the client, and many providers issue a random identifier that means something only to the issuer, which resolves it through a token introspection endpoint. The shape is the quick test: a JWT is three base64url segments separated by dots and almost always begins with eyJ. If yours carries no dots there are no claims inside to read, and no decoder can invent them. Refresh tokens and opaque session tokens behave the same way by design — they are meant to be presented, not inspected.',
      },
      {
        q: 'Does decoding a JWT mean it is valid?',
        a: 'No, and the difference matters. The header and payload are base64url-encoded, not encrypted, so anyone holding a token can read them — that is why a JWT is never a place to put a secret. Only checking the signature against the right key tells you the token is genuine and unaltered, and that its claims can be trusted.',
      },
      {
        q: 'Which signature algorithms can it verify?',
        a: 'HS256, HS384 and HS512 with a shared secret, and RS256/384/512, PS256/384/512 and ES256/384/512 with a public key given as a PEM block, a single JWK, or a whole JWKS — in which case the token’s kid picks the key. Verification uses the browser’s built-in WebCrypto, so no key material is sent anywhere.',
      },
      {
        q: 'Is my signing key or secret stored?',
        a: 'No. Most tools on this site save your input to localStorage so a refresh does not lose your work; the verification key is deliberately excluded. It is held in memory, used for the check, and gone when you leave the page.',
      },
      {
        q: 'Why does my token show as expired?',
        a: 'The exp claim is a NumericDate — seconds since 1970 — and the decoder shows it as a real date alongside how long ago it passed. An expired token is the most common cause of a sudden 401 from an API that was working a moment earlier. A nbf claim in the future does the same thing at the other end.',
      },
    ],
    keywords: [
      'jwt decoder',
      'decode jwt',
      'jwt verify signature',
      'json web token decoder',
      'jwt debugger',
      'jwt decoder online free',
      'decode jwt without uploading',
    ],
    icon: 'key',
    status: 'live',
  },
  {
    id: 'jwt-encoder',
    href: '/jwt/encoder',
    category: 'jwt',
    name: 'JWT Encoder',
    tagline: 'Build a token from claims, and really sign it',
    does: ['Header and payload', 'HS / RS / PS / ES', 'Expiry presets', 'Signs with WebCrypto'],
    title: 'JWT Encoder — build and sign a token',
    description:
      'Free online JWT encoder. Build a JSON Web Token from your own claims and sign it with HS, RS, PS or ES. The key never leaves your browser.',
    overview:
      'A JWT encoder that produces a genuinely signed token rather than a base64 lookalike. Write the header and payload as JSON, pick an algorithm, and paste the shared secret for an HS algorithm or a PKCS#8 private key for RS, PS or ES — the signature is computed by your browser’s own WebCrypto. Expiry, issued-at and not-before can be stamped from presets so you never hand-convert an epoch again.',
    faqs: [
      {
        q: 'Is it safe to paste a signing key into this encoder?',
        a: 'The key is used in your own tab and dropped — never written to storage, and there is no backend that could receive it. That said, a signing key is the most dangerous secret in any system that uses JWTs, because whoever holds it can mint tokens your services will accept. For a production key, generating tokens in your own environment is still the better habit; this tool is built for development, testing and learning.',
      },
      {
        q: 'Which algorithms can it sign with?',
        a: 'HS256, HS384 and HS512 with a shared secret, and RS256/384/512, PS256/384/512 and ES256/384/512 with a private key given as a PKCS#8 PEM block or a private JWK. It will also produce the unsecured `alg: none` token, clearly marked as proving nothing, because reproducing one is how you test that your verifier rejects it.',
      },
      {
        q: 'Why does it refuse my short secret?',
        a: 'RFC 7518 requires an HMAC key at least as long as the hash — 32 bytes for HS256, 48 for HS384, 64 for HS512. Browsers will happily sign with a four-character secret, and the resulting token can be cracked offline in seconds. The encoder blocks that by default and lets you override it, since reproducing a weak token is sometimes exactly the task.',
      },
      {
        q: 'Can it overwrite the algorithm in my header?',
        a: 'It always writes `alg` from the algorithm you picked, and that is deliberate. A header claiming one algorithm over a signature made with another is not a token, it is the setup for the best-known JWT vulnerability. Every other header field you write — `kid`, `cty`, anything custom — is kept exactly as you typed it.',
      },
      {
        q: 'How do I set the expiry?',
        a: 'Press one of the expiry presets and `iat`, `exp` and optionally `nbf` are stamped into the payload as NumericDate seconds, all from the same instant so they cannot disagree by a second. You can also type the numbers yourself; the encoder does not require the presets.',
      },
    ],
    keywords: [
      'jwt encoder',
      'jwt generator',
      'create jwt',
      'sign jwt online',
      'json web token generator',
      'jwt token generator online',
      'sign jwt hs256 online',
    ],
    icon: 'key-stamp',
    status: 'live',
  },
  {
    id: 'text-counter',
    href: '/text/counter',
    category: 'text',
    name: 'Text Counter',
    tagline: 'Words, characters, sentences and paragraphs at once',
    does: ['Words and characters', 'Sentences and paragraphs', 'Reading time', 'Keyword frequency'],
    title: 'Word Counter — words, characters, sentences',
    description:
      'Free online word and character counter. Counts words, characters, sentences and paragraphs as you type, with reading time. Runs in your browser.',
    overview:
      'A word counter that counts everything at once — words, characters with and without spaces, sentences, paragraphs, lines and UTF-8 bytes — and updates as you type. It also estimates reading and speaking time, tracks the limits people are actually writing against, and lists which words you used most. Counting uses the browser’s own Unicode text segmentation, so Japanese and Chinese are counted by word rather than reported as one enormous word, and contractions are not split in two.',
    faqs: [
      {
        q: 'How does it count words in Japanese or Chinese?',
        a: 'Correctly, which most word counters do not. Japanese and Chinese put no spaces between words, so counting by splitting on whitespace reports a whole paragraph as one word. This tool uses the browser’s built-in Unicode text segmentation, which knows where words actually break in every script, and it measures reading time for CJK in characters per minute rather than words per minute.',
      },
      {
        q: 'What counts as a sentence or a paragraph?',
        a: 'A sentence is decided by the Unicode sentence-breaking rules, so "Dr. Smith went to Washington D.C. yesterday" is one sentence and not three, and the ideographic full stop is recognised. A paragraph is a block separated by a blank line; if the text has no blank lines at all, each non-empty line is counted as one.',
      },
      {
        q: 'How is reading time calculated?',
        a: 'At 238 words per minute for alphabetic text, which is the median for adult silent reading of general prose, and 400 characters per minute for CJK. Speaking time uses the slower rates a presenter actually manages, around 140 words per minute. They are estimates, not measurements — dense technical writing runs slower than a novel.',
      },
      {
        q: 'Is my text uploaded anywhere?',
        a: 'No. Counting is JavaScript running in your own tab, in a Web Worker so a long document does not freeze the page. Disconnect from the network and it keeps working. This matters more than it sounds for a text counter, since the things people count tend to be drafts, cover letters and unpublished writing.',
      },
      {
        q: 'Does it show character counts for Twitter or a meta description?',
        a: 'Yes. The limits panel tracks the caps people are usually writing against — a 280-character post, a 160-character SMS, a 60-character page title and a 155-character meta description — and shows how much room is left in each. The two SEO figures are approximations, since Google truncates on rendered width rather than character count.',
      },
    ],
    keywords: [
      'word counter',
      'character counter',
      'count words online',
      'sentence counter',
      'paragraph counter',
      'word count tool online free',
      'reading time calculator',
    ],
    icon: 'ruler',
    status: 'live',
  },
  {
    id: 'text-formatter',
    href: '/text/formatter',
    category: 'text',
    name: 'Text Formatter',
    tagline: 'Strip the mess out of text somebody else wrote',
    does: ['Remove extra spaces', 'Delete duplicate lines', 'Change case', 'Tidy punctuation'],
    title: 'Text Formatter — clean up messy text',
    description:
      'Free online text formatter and cleaner. Remove extra spaces and duplicate lines, change case, and tidy punctuation. Runs entirely in your browser.',
    overview:
      'A text formatter you drive rather than one that decides for you. Every operation is a switch — collapse repeated spaces, strip trailing whitespace, remove duplicate or blank lines, sort lines, convert to upper, lower, title or sentence case, and tidy the punctuation of English prose. Nothing runs unless you turn it on, and the tool reports exactly what each switch changed, so the result is something to accept rather than something to re-read.',
    faqs: [
      {
        q: 'Can it fix grammar?',
        a: 'No, and it says so rather than pretending. Real grammar correction — agreement, tense, article choice — needs either a server or a WebAssembly language model, and this site has no backend and a Content-Security-Policy that does not permit WebAssembly. What it does instead is the mechanical layer people usually mean: repeated words, missing spaces after punctuation, spaces before punctuation, straight quotes, and capitalisation. Those are typography, where the right answer is a rule rather than a judgement.',
      },
      {
        q: 'What does "remove duplicate lines" keep?',
        a: 'The first occurrence of each line, in its original position, comparing the whole line exactly. Blank lines are never deduplicated, since they are what separates paragraphs and collapsing them would silently reflow the document into one block.',
      },
      {
        q: 'How does title case handle acronyms?',
        a: 'It leaves them alone. Any word with a capital letter after its first — JSON, iPhone, McCarthy — is passed through untouched, because lowercasing it to re-capitalise the first letter would turn JSON into Json. Minor words like "of" and "the" stay lowercase unless they open or close the line.',
      },
      {
        q: 'Will it break my code, URLs or decimal numbers?',
        a: 'The punctuation rules are written to avoid exactly that. A space is never inserted after a comma or colon that is followed by a digit, so 1,000 and 12:30 survive. A full stop only gains a space between a lowercase run and a capital, which leaves e.g., Node.js, 3.14 and utildock.dev untouched. The smart-quote rule skips anything inside backticks.',
      },
      {
        q: 'Is my text sent anywhere?',
        a: 'No. Every transform runs in a Web Worker inside your own tab, and there is no server of ours that could receive the text. It works with the network disconnected.',
      },
    ],
    keywords: [
      'text formatter',
      'remove extra spaces',
      'remove duplicate lines',
      'text cleaner online',
      'change case online',
      'remove blank lines online',
      'sort lines alphabetically online',
    ],
    icon: 'plane',
    status: 'live',
  },
  {
    id: 'base64',
    href: '/encode/base64',
    category: 'encode',
    name: 'Base64 Encode / Decode',
    tagline: 'Turn text or a file into Base64, or back again',
    does: [
      'Text and files',
      'Standard and URL-safe',
      'Data URIs',
      'Exact error position',
    ],
    title: 'Base64 Encode / Decode — text and files',
    description: 'Free online Base64 encoder and decoder for text and files. Handles UTF-8, URL-safe Base64 and data: URIs. Runs entirely in your browser.',
    overview: 'A Base64 converter that handles text and files in both directions. Accents, emoji and every script come through intact, a broken input is reported with its line and column, and a result that is not text is offered as a file and not shown as gibberish. The conversion runs in this tab, so nothing is uploaded.',
    faqs: [
      {
        q: 'Is Base64 encryption?',
        a: 'No. It writes the same data with 64 harmless characters, and anyone can reverse it without a key. A password in a Basic Authorization header is as good as readable. Use Base64 to move data through systems that only accept text, never to hide it.',
      },
      {
        q: 'What is the difference between standard and URL-safe Base64?',
        a: 'Two characters. The standard alphabet uses + and /, which have their own meaning in a URL. The URL-safe one uses - and _ instead, and often leaves out the = at the end. The decoder reads both without being told which it is.',
      },
      {
        q: 'What does the decoder accept?',
        a: 'Both alphabets, missing padding, spaces and line breaks. It also reads data: URIs, PEM blocks such as certificates, and a value copied with its Basic prefix. Anything else is an error, shown with its line and column. It does not skip characters it does not know, because the result would be wrong without a sign.',
      },
      {
        q: 'Why is my decoded result not shown?',
        a: 'Because it is not UTF-8 text. It may be an image, an archive, encrypted data or text in an older encoding such as Latin-1. Shown as text it would be gibberish, so you get the size and a download with the exact bytes.',
      },
      {
        q: 'How large can a file be?',
        a: 'Up to 100 MB. The work is done in a Web Worker, so the page stays responsive, and a long result is shown in part. Base64 is about a third larger than the original, so a data: URI makes sense only for small files.',
      },
      {
        q: 'Is my input uploaded or saved?',
        a: 'Neither. The conversion is JavaScript in your own tab and works with the network disconnected. Because Base64 often holds credentials, the input is not saved in this browser either: reloading the page clears it. Only the switches are remembered.',
      },
    ],
    keywords: [
      'base64 encode',
      'base64 decode',
      'base64 encoder',
      'base64 decoder online',
      'file to base64',
      'base64url decode',
      'base64 decode without uploading',
    ],
    icon: 'base64',
    status: 'live',
  },
  {
    id: 'url-encoder',
    href: '/encode/url',
    category: 'encode',
    name: 'URL Encode / Decode',
    tagline: 'Percent-encode a value or a URL, or decode one',
    does: [
      'Component or full URL',
      '+ as space',
      'Exact error position',
      'Query parameters listed',
    ],
    title: 'URL Encode / Decode — percent-encoding online',
    description: 'Free online URL encoder and decoder. Encode a value or a whole URL, decode it again and read its query parameters. Runs entirely in your browser.',
    overview: 'A URL encoder and decoder that makes the usual question explicit: are you encoding one value or a whole URL? It follows the functions built into JavaScript, says where a broken % sequence is, and lists the query parameters of a URL in readable form. The conversion runs in this tab, so nothing is uploaded.',
    faqs: [
      {
        q: 'Should I use encodeURI or encodeURIComponent?',
        a: 'For a value that goes into a URL, use Component, which works like encodeURIComponent. It also escapes &, = and /, so the value cannot break the URL apart. For a complete URL that only contains spaces or accents, use Full URL, which works like encodeURI and leaves those characters alone.',
      },
      {
        q: 'Is a space %20 or +?',
        a: '%20 is right everywhere in a URL. A + means a space only in form data, which includes most query strings. In a path it is an ordinary plus sign. Turn on “+ as space” when you work with form data. A real plus sign is then written %2B.',
      },
      {
        q: 'Why can my text not be decoded?',
        a: 'Either a % is not followed by two hexadecimal digits, as in “100% sure”, or the escapes are not UTF-8. For example, %E9 is an é in the old Latin-1 encoding, while UTF-8 writes %C3%A9. The tool gives the line and column of the first one.',
      },
      {
        q: 'Why do I see %2520 in my URL?',
        a: 'It was encoded twice. A space became %20, and then the % itself became %25. Decode it twice to get the space back. When you encode text that already contains escapes, the tool points it out.',
      },
      {
        q: 'Is my URL uploaded or saved?',
        a: 'Neither. The conversion is JavaScript in your own tab, and the URL is never opened. Because query strings often hold tokens, the input is not saved in this browser either: reloading the page clears it. Only the switches are remembered.',
      },
    ],
    keywords: [
      'url encode',
      'url decode',
      'url encoder',
      'url decoder online',
      'percent encoding',
      'encodeuricomponent online',
      'query string parser',
    ],
    icon: 'percent',
    status: 'live',
  },
];

export const LIVE_TOOLS = TOOLS.filter((t) => t.status === 'live');

/**
 * Categories that have at least one tool, in registry order. The homepage
 * directory is built from this, so a new category appears there by adding it to
 * CATEGORIES and pointing a tool at it — the page itself never changes.
 */
export function populatedCategories(): { category: Category; tools: Tool[] }[] {
  return CATEGORIES.map((category) => ({
    category,
    tools: toolsInCategory(category.id),
  })).filter((group) => group.tools.length > 0);
}

export function toolsInCategory(category: CategoryId): Tool[] {
  return TOOLS.filter((t) => t.category === category);
}

export function getCategory(id: CategoryId): Category {
  const category = CATEGORIES.find((c) => c.id === id);
  if (!category) throw new Error(`Unknown category id: ${id}`);
  return category;
}

/**
 * A tool name split at its category prefix. Headings render both halves so the
 * full searchable name is in the markup, with the prefix visually quieter.
 */
export function splitName(tool: Tool): { prefix: string; rest: string } {
  const prefix = `${getCategory(tool.category).name} `;
  return tool.name.startsWith(prefix)
    ? { prefix: prefix.trim(), rest: tool.name.slice(prefix.length) }
    : { prefix: '', rest: tool.name };
}

export function getTool(id: string): Tool {
  const tool = TOOLS.find((t) => t.id === id);
  if (!tool) throw new Error(`Unknown tool id: ${id}`);
  return tool;
}

/**
 * For the "related tools" rail at the bottom of a tool page: every live tool of
 * the same category, then the first of each other one. No limit to raise as a
 * category grows, and none of its tools can fall off the end.
 */
export function relatedTools(id: string): Tool[] {
  const { category } = getTool(id);
  const own = LIVE_TOOLS.filter((t) => t.id !== id && t.category === category);
  const others = CATEGORIES.filter((c) => c.id !== category).flatMap(
    (c) => LIVE_TOOLS.find((t) => t.category === c.id) ?? [],
  );
  return [...own, ...others];
}
