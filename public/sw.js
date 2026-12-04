/*
 * MacroSnap service worker — makes the home-screen app open with no signal
 * (gym basements). scripts/pwa-postbuild.js fills in the build id and the list
 * of files to precache.
 *
 *  - Only same-origin GETs are handled. API calls (Anthropic, Gemini, USDA,
 *    Open Food Facts) always go straight to the network and are never cached.
 *  - Pages are network-first so a new deploy shows up on the next launch, with
 *    the cached shell as the offline fallback.
 *  - Everything else is content-hashed by the bundler, so cache-first is safe.
 */
const BUILD_ID = '__BUILD_ID__';
const PRECACHE = self.__PRECACHE__ || [];
const CACHE = `macrosnap-${BUILD_ID}`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith('macrosnap-') && k !== CACHE).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && !response.redirected) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put('/', copy));
          }
          return response;
        })
        .catch(() => caches.match('/', { cacheName: CACHE }).then((hit) => hit || Response.error())),
    );
    return;
  }

  event.respondWith(
    caches.match(request, { cacheName: CACHE }).then(
      (hit) =>
        hit ||
        fetch(request).then((response) => {
          if (response.ok && response.type === 'basic' && url.pathname !== '/sw.js') {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        }),
    ),
  );
});
