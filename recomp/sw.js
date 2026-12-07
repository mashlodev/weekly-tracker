/* Recomp offline cache: fresh copy when online (3 s timeout), cached copy at the gym with no signal. */
const CACHE = 'recomp-2026-12-07c';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const fromCache = () => caches.match(req, { ignoreSearch: true }).then((m) => m || caches.match('./index.html'));
  const fromNet = fetch(req).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; });
  const timeout = new Promise((resolve) => setTimeout(resolve, 3000)).then(fromCache);
  e.respondWith(Promise.race([fromNet.catch(fromCache), timeout]).then((r) => r || fromNet).catch(fromCache));
});
