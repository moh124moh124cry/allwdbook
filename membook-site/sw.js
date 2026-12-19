// Network-first navigation keeps news and market information fresh.
const CACHE = 'membook-shell-v1';
const HOME = '/';

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.add(HOME);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('membook-shell-') && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

// Only cache the public home page. Do not cache market API responses or external resources.
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || event.request.mode !== 'navigate' ||
      url.origin !== self.location.origin || url.pathname !== HOME) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(event.request);
      if (response.ok && response.headers.get('content-type')?.includes('text/html')) {
        try { await (await caches.open(CACHE)).put(HOME, response.clone()); }
        catch (_) { /* The online page still works if caching fails. */ }
      }
      return response;
    } catch (_) {
      const offline = await caches.match(HOME, { cacheName: CACHE });
      return offline || new Response('MemBook is offline. Please reconnect and try again.', {
        status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
  })());
});
