const CACHE_NAME = 'perf-v1';

const PRECACHE_URLS = [
  './',
  'index.html',
  'manifest.json',
  'data/airports.json',
  'data/RJCC.json',
  'data/RJCB.json',
  'data/RJCK.json',
  'data/RJEC.json',
  'data/RJSA.json',
  'data/RJTT.json',
  'data/RJGG.json',
  'data/RJNK.json',
  'data/RJOO.json',
  'data/RJOA.json',
  'data/RJOB.json',
  'data/RJOT.json',
  'data/RJOM.json',
  'data/RJOK.json',
  'data/RJOS.json',
  'data/RJFF.json',
  'data/RJFU.json',
  'data/RJFT.json',
  'data/RJFK.json',
  'data/RJFO.json',
  'data/RJFM.json',
  'data/ROAH.json',
  'icons/icon-512.png',
  'icons/icon-192.png',
  'icons/apple-touch-icon.png',
  'icons/favicon-32.png',
  'icons/favicon-16.png'
];

// Install: precache all local resources
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

// Activate: remove old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// Fetch: cache-first for local, stale-while-revalidate for Google Fonts
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Google Fonts: stale-while-revalidate
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.open(CACHE_NAME).then(cache =>
        cache.match(event.request).then(cached => {
          const fetched = fetch(event.request).then(response => {
            cache.put(event.request, response.clone());
            return response;
          }).catch(() => cached);
          return cached || fetched;
        })
      )
    );
    return;
  }

  // Local resources: cache-first
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request))
  );
});
