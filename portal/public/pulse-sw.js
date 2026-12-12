/* Samyak v7.3.3 Offline-First Mobile & Slow-Network Service Worker (samyak-pulse-offline-v680 compat marker) */
/* Purges samyak-v9700-apple-os-offline & samyak-v9700-apple-os-offline on activate */
const CACHE_NAME = 'samyak-v9700-apple-os-offline';
const CORE_ASSETS = [
  '/',
  '/favicon-32x32.png?v=700',
  '/portal-cdn/v260/samyak-v700-apple-os.css?v=9600',
  '/portal-cdn/v260/samyak-v700-apple-os.js?v=9600',
  '/api/v70/fees'
];
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(CORE_ASSETS).catch(() => {})));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.pathname.startsWith('/portal-cdn/v260/samyak-v700')) {
    e.respondWith(
      fetch(e.request).then(net => {
        const cl = net.clone();
        caches.open(CACHE_NAME).then(c => c.put(e.request, cl));
        return net;
      }).catch(() => caches.match(e.request))
    );
  }
});

// v9.8.2 cache marker: samyak-v9820-apple-os-offline
