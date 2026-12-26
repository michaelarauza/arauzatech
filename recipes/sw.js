// Keeps the kitchen screen working offline. Network first, so updates show up on their own.
const CACHE = 'recipes-v1', FILES = ['show.html', 'prices.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), f = FILES.find(x => u.pathname === '/recipes/' + x);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !f) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(f, copy)); return r; } return caches.match(f).then(m => m || r); })
    .catch(() => caches.match(f)));
});
