/**
 * UtilDock service worker. Hand-written and kept short so it stays auditable:
 * it talks to no other origin and caches only this site's own files.
 *
 *   install    saves every script, style and font of this build, and every page
 *              in the visitor's language, so the whole dock works offline
 *   /_astro/*  and /fonts/*, whose names carry a content hash → cache first
 *   documents  network first, falling back to the saved copy
 *   other GETs stale-while-revalidate
 *
 * Bump VERSION when any of that changes.
 */

const VERSION = 'v13';

/**
 * Filled in by scripts/precache.mjs after the build. BUILD changes whenever a
 * page or an asset does, so each deploy gets caches of its own: saved pages and
 * the scripts they name always come from the same build. In dev the tokens stay
 * as they are, install fails, and there is simply no service worker.
 */
const BUILD = '{{BUILD}}';
const ASSETS = '{{ASSETS}}'.split(' ');
/** The unprefixed pages. Every language has the same set under its prefix. */
const PAGES = '{{PAGES}}'.split(' ');

const ASSET_CACHE = `utildock-assets-${VERSION}-${BUILD}`;
const PAGE_CACHE = `utildock-pages-${VERSION}-${BUILD}`;

/**
 * Kept in step with `src/lib/i18n/locales.ts` by hand — this file ships as-is
 * and imports nothing. English is absent because it has no prefix.
 */
const LOCALES = ['es', 'de', 'fr', 'pt-br', 'ja', 'ru', 'zh'];

function localePrefix(pathname) {
  const first = pathname.split('/')[1];
  return LOCALES.includes(first) ? `/${first}` : '';
}

/**
 * Fetch whatever the cache does not hold yet. Rejects if anything is missing,
 * but keeps what did arrive, so a retry only fetches the rest.
 */
async function save(cacheName, urls, usable = async () => true) {
  const cache = await caches.open(cacheName);
  await Promise.all(
    urls.map(async (url) => {
      if (await cache.match(url)) return;
      // Pages are revalidated; the hashed files answer from the browser's own
      // cache, so what the open page already downloaded is not fetched twice.
      const response = await fetch(url, { cache: url.endsWith('/') ? 'no-cache' : 'default' });
      if (!storable(response) || !(await usable(response.clone()))) {
        throw new Error(`Could not save ${url}`);
      }
      await cache.put(url, response);
    }),
  );
}

/**
 * True if every script and style the page names is one this worker saved. It is
 * not when a deploy lands between this worker's build and the fetch, and saving
 * that page would leave it without its scripts offline.
 */
async function fromThisBuild(response) {
  const named = (await response.text()).match(/\/_astro\/[\w.-]+/g) ?? [];
  return named.every((asset) => ASSETS.includes(asset));
}

/**
 * Save one language's pages. Only the languages this visitor opens: caching all
 * eight to serve one is megabytes of waste.
 */
const primed = new Set();

async function prime(prefix) {
  if (primed.has(prefix)) return;
  primed.add(prefix);
  try {
    await save(PAGE_CACHE, PAGES.map((page) => `${prefix}${page}`), fromThisBuild);
  } catch (error) {
    primed.delete(prefix);
    throw error;
  }
}

/** The languages of the tabs open now, and those an earlier version had saved. */
async function languagesInUse() {
  const tabs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  const prefixes = new Set(tabs.map((tab) => localePrefix(new URL(tab.url).pathname)));
  for (const prefix of ['', ...LOCALES.map((locale) => `/${locale}`)]) {
    if (await caches.match(`${prefix}/`)) prefixes.add(prefix);
  }
  return [...prefixes];
}

/**
 * All or nothing. If a file cannot be fetched the install fails, the previous
 * version keeps serving its own complete set, and the browser tries again on
 * the next visit. A half-filled cache would offer pages whose scripts are gone.
 */
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      await save(ASSET_CACHE, ASSETS);
      for (const prefix of await languagesInUse()) await prime(prefix);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('utildock-') && key !== ASSET_CACHE && key !== PAGE_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

/** `cache.put` rejects a response that arrived via a redirect. */
function storable(response) {
  return response.ok && !response.redirected;
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  // These names carry a content hash, so a `Vary` header has nothing to say. A
  // module script sends `Origin`, the fetch that saved it did not, and a host
  // that varies on it would leave every tool dead offline.
  const hit = await cache.match(request, { ignoreVary: true });
  if (hit) return hit;

  const response = await fetch(request);
  if (storable(response)) cache.put(request, response.clone());
  return response;
}

/**
 * The pages are static, so a query string changes nothing and the slashless
 * form is the same page. All of them should find the saved copy.
 */
function pageKey(url) {
  return url.pathname.endsWith('/') ? url.pathname : `${url.pathname}/`;
}

/**
 * Answers from the network and does not save it: `prime` already holds every
 * page, and a page from a newer build must not replace one that is complete.
 */
async function networkFirst(request, url, prefix) {
  try {
    return await fetch(request);
  } catch (error) {
    const cache = await caches.open(PAGE_CACHE);
    const hit = await cache.match(pageKey(url), { ignoreVary: true });
    if (hit) return hit;
    // Offline and never saved: fall back to the home page shell — in the
    // language of the address that was asked for, not in English. Landing a
    // Russian reader on the English homepage is a worse failure than the one
    // it is recovering from.
    const home = (await cache.match(`${prefix}/`)) || (await cache.match('/'));
    if (home) return home;
    throw error;
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request, { ignoreVary: true });
  const network = fetch(request)
    .then((response) => {
      if (storable(response)) cache.put(request, response.clone());
      return response;
    })
    .catch(() => hit);
  return hit ?? network;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.startsWith('/_astro/') || url.pathname.startsWith('/fonts/')) {
    event.respondWith(cacheFirst(request, ASSET_CACHE));
    return;
  }

  if (request.mode === 'navigate' || request.destination === 'document') {
    const prefix = localePrefix(url.pathname);
    event.respondWith(networkFirst(request, url, prefix));
    // A language opened for the first time. Failing costs nothing: the next
    // navigation tries again.
    event.waitUntil(prime(prefix).catch(() => undefined));
    return;
  }

  event.respondWith(staleWhileRevalidate(request, ASSET_CACHE));
});
