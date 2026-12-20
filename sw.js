// Offline cache. A new build installs in the background and takes over on the next launch.
// Only this cache is ever touched: the tracker lives in localStorage and is never cleared here.
const CACHE = 'umr-5ba890a85add';
const FILES = ["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png","icon-maskable-512.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith('umr-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c =>
    (await c.match(r, { ignoreSearch: true })) || (r.mode === 'navigate' && await c.match('./')) || fetch(r)));
});
// The page asks for this at launch, when an update downloaded earlier is waiting.
self.addEventListener('message', e => { if (e.data === 'activate') self.skipWaiting(); });
