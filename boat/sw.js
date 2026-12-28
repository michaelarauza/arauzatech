// Keeps Boat hours working with no signal. Network first, saved copy as fallback.
const CACHE = 'boat-hours-v1';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.add('./')));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(e.request);
    const net = fetch(e.request).then(r => {
      if (r.ok || r.type === 'opaque') cache.put(e.request, r.clone());
      return r;
    });
    if (!saved) return net.catch(async () => (await cache.match('./')) || Response.error());
    // Weak signal on the water: give the network 3 seconds, then use the saved copy.
    net.catch(() => {});
    return Promise.race([net.catch(() => saved), new Promise(r => setTimeout(() => r(saved), 3000))]);
  })());
});
