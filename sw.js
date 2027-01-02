const CACHE_NAME = 'csc-portal-v5';

// Install hote hi turant active ho jaye (wait na kare)
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

// Purane sabhi cache delete karke naya control le le
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Network-First Strategy: Pehle internet se fresh file lao, offline ho tabhi cache dikhao
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        const responseClone = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseClone);
        });
        return networkResponse;
      })
      .catch(() => caches.match(event.request))
  );
});
