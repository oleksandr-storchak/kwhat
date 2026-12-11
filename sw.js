// Cache name changes on every deploy: the GitHub Pages workflow replaces __VERSION__
// with the commit SHA, so a new deploy = new sw.js = fresh precache + old cache removed.
// Locally it stays "__VERSION__" — fine, because pages are always fetched network-first.
const VERSION = '__VERSION__';
const CACHE = `ev-charge-calc-${VERSION}`;
const PRECACHE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icon.svg',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-192.png',
  'icon-maskable-512.png',
  'apple-touch-icon.png',
];
const NETWORK_TIMEOUT = 3000; // ms; on a slow connection show the cached copy instead

self.addEventListener('install', e => {
  // cache: 'reload' → bypass the HTTP cache so we precache what was just deployed
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(PRECACHE.map(u => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network first (so updates show up at once), cache as fallback (offline / slow network).
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  // one cache entry per file: drop ?query, and every page navigation maps to './'
  const url = new URL(req.url); url.search = ''; url.hash = '';
  const key = req.mode === 'navigate' ? new URL('./', self.registration.scope).href : url.href;

  let saved;
  const network = fetch(req, { cache: 'no-cache' }).then(res => {   // no-cache = revalidate (cheap 304)
    if (res.ok) {
      const copy = res.clone();
      saved = caches.open(CACHE).then(c => c.put(key, copy));      // in background, don't delay the answer
    }
    return res;
  });
  // keep the worker alive until the cache write is done, even if we answered from cache
  e.waitUntil(network.then(() => saved, () => {}));

  const fromCache = () => caches.match(key);

  const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), NETWORK_TIMEOUT));

  e.respondWith(
    Promise.race([network, timeout]).catch(async () => (await fromCache()) || network)
  );
});
