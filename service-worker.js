// Iron Ranks — offline cache
// IMPORTANT: bump CACHE_NAME on every release. It's the only thing that forces old
// devices to drop a stale cache — without it, network-first below still protects you,
// but bumping this also fully resets anyone who was stuck on a broken/old cache.
const CACHE_NAME = 'iron-ranks-v2';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n)))
    ).then(() => self.clients.claim())
  );
});

// Network-first for the app itself (HTML/CSS/JS) — always fetch the latest code when
// online, only falling back to the cached copy when there's no connection. This is what
// makes updates actually take effect; a pure cache-first strategy here would mean a
// device could get permanently stuck serving an old version of script.js forever.
const NETWORK_FIRST_EXTENSIONS = ['.html', '.css', '.js'];

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const isNavigation = req.mode === 'navigate';
  const isNetworkFirst = isNavigation || NETWORK_FIRST_EXTENSIONS.some((ext) => req.url.endsWith(ext));

  if (isNetworkFirst) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const resClone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || (isNavigation ? caches.match('./index.html') : undefined)))
    );
    return;
  }

  // Cache-first for rarely-changing static assets (icons, manifest).
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        const resClone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
        return res;
      }).catch(() => cached);
    })
  );
});
