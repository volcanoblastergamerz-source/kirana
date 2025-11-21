const CACHE_NAME = 'dilip-kirana-v1';
const FILES_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json',
  // fonts & icons loaded from Google may not be cached here; browser will handle them
];

// install
self.addEventListener('install', (evt) => {
  evt.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(FILES_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// activate
self.addEventListener('activate', (evt) => {
  evt.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.map((key) => {
        if (key !== CACHE_NAME) return caches.delete(key);
      })
    ))
  );
  self.clients.claim();
});

// fetch - simple cache-first
self.addEventListener('fetch', (evt) => {
  if (evt.request.method !== 'GET') return;
  evt.respondWith(
    caches.match(evt.request).then((resp) => {
      return resp || fetch(evt.request).then((response) => {
        // optionally cache new requests (only same-origin)
        if (evt.request.url.startsWith(self.location.origin)) {
          caches.open(CACHE_NAME).then((cache) => {
            try { cache.put(evt.request, response.clone()); } catch(e) {}
          });
        }
        return response;
      }).catch(() => {
        // fallback: return offline fallback (simple text)
        return new Response('<h3>Offline</h3><p>Open the app while online to cache content.</p>', { headers: { 'Content-Type': 'text/html' } });
      });
    })
  );
});
