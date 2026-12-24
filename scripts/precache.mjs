/**
 * Fills in the three parts of dist/sw.js that are only known after the build:
 * the assets, the pages, and a hash over both that names this build's caches.
 *
 * Read from the output rather than kept as a list, because the service worker
 * refuses to install if one entry is missing.
 *
 * Runs from npm's postbuild hook.
 */
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const worker = join(dist, 'sw.js');

const files = (await readdir(dist, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) => `${entry.parentPath.slice(dist.length)}/${entry.name}`.replaceAll('\\', '/'))
  .sort();

const assets = files.filter(
  (file) =>
    file.startsWith('/_astro/') ||
    file.endsWith('.woff2') ||
    file === '/favicon.svg' ||
    file === '/manifest.webmanifest',
);

let source = await readFile(worker, 'utf8');

const locales = [...source.match(/const LOCALES = \[(.*)\]/)[1].matchAll(/'([^']+)'/g)].map(
  ([, locale]) => locale,
);
const html = files.filter((file) => file.endsWith('/index.html') && file !== '/og/index.html');
const pages = html
  .map((file) => file.slice(0, -'index.html'.length))
  .filter((page) => !locales.includes(page.split('/')[1]));

/* Every language must have every page. This also catches a locale that was added
   to the site and not to the list in sw.js. */
const expected = pages.length * (locales.length + 1);
const complete = locales.every((locale) =>
  pages.every((page) => html.includes(`/${locale}${page}index.html`)),
);
if (assets.length === 0 || !complete || html.length !== expected) {
  console.error('\n  precache: the languages in public/sw.js do not match the built pages.\n');
  process.exit(1);
}

const hash = createHash('sha256');
for (const file of [...assets, ...html]) hash.update(file).update(await readFile(join(dist, file)));

for (const [token, value] of [
  ['{{BUILD}}', hash.digest('hex').slice(0, 10)],
  ['{{ASSETS}}', assets.join(' ')],
  ['{{PAGES}}', pages.join(' ')],
]) {
  if (source.split(token).length !== 2) {
    console.error(`\n  precache: expected exactly one ${token} in public/sw.js.\n`);
    process.exit(1);
  }
  source = source.replace(token, value);
}
await writeFile(worker, source);

console.log(`  precache: ${assets.length} assets, ${pages.length} pages per language`);
