// Works offline. The page is always checked online first, so edits show up the next time you open the app.
const CACHE = 'stub-1';
const FILES = ['./', 'manifest.webmanifest', 'figtree.woff2', 'icon-192.png', 'pdf.min.js', 'pdf.worker.min.js'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('stub-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const page = e.request.mode === 'navigate';
  const online = () => fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(page ? './' : e.request, copy)); } return r; });
  e.respondWith(page ? online().catch(() => caches.match('./')) : caches.match(e.request).then(hit => hit || online()));
});
