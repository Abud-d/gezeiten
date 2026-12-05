// Offline-Fähigkeit: Netzwerk zuerst (damit Updates sofort ankommen), sonst Cache.
// Der Service Worker speichert nur die App-Dateien – nie deine Daten.
const CACHE = 'gezeiten-v3';
const FILES = [
  './', './index.html', './css/app.css', './fonts/atkinson.woff2', './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/icon-512.png',
  './js/app.js', './js/cycle.js', './js/science.js', './js/messages.js', './js/store.js', './js/state.js', './js/ui.js', './js/icons.js',
  './js/views/today.js', './js/views/calendar.js', './js/views/entry.js', './js/views/insights.js',
  './js/views/partner.js', './js/views/onboarding.js', './js/views/lock.js', './js/views/settings.js',
  './manifest.webmanifest', './icons/icon.svg', './icons/icon-maskable.svg',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }) // immer beim Server nachfragen, ob es eine neue Version gibt
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./index.html'))),
  );
});
