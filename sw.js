// Офлайн-кэш AdsLAB. При каждом обновлении приложения меняйте VERSION.
const VERSION = 'adslab-v2';
const ASSETS = [
  "./",
  "index.html",
  "styles.css",
  "data.js",
  "app.js",
  "manifest.webmanifest",
  "icons/apple-touch-icon.png",
  "icons/favicon-32.png",
  "icons/favicon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/icon.svg",
  "icons/logo-full-dark.svg",
  "icons/logo-full.svg",
  "icons/logo-header.svg",
  "fonts/manrope-cyrillic-400-normal.woff2",
  "fonts/manrope-cyrillic-500-normal.woff2",
  "fonts/manrope-cyrillic-600-normal.woff2",
  "fonts/manrope-cyrillic-700-normal.woff2",
  "fonts/manrope-cyrillic-800-normal.woff2",
  "fonts/manrope-latin-400-normal.woff2",
  "fonts/manrope-latin-500-normal.woff2",
  "fonts/manrope-latin-600-normal.woff2",
  "fonts/manrope-latin-700-normal.woff2",
  "fonts/manrope-latin-800-normal.woff2",
  "fonts/oswald-cyrillic-400-normal.woff2",
  "fonts/oswald-cyrillic-500-normal.woff2",
  "fonts/oswald-cyrillic-600-normal.woff2",
  "fonts/oswald-cyrillic-700-normal.woff2",
  "fonts/oswald-latin-400-normal.woff2",
  "fonts/oswald-latin-500-normal.woff2",
  "fonts/oswald-latin-600-normal.woff2",
  "fonts/oswald-latin-700-normal.woff2"
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Сначала из кэша (быстро и без сети), в фоне обновляем кэш.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(VERSION).then(async (cache) => {
    const hit = await cache.match(req, { ignoreSearch: true });
    const net = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => hit);
    if (hit) { e.waitUntil(net.then(() => undefined, () => undefined)); return hit; }
    return net;
  }));
});

// Настоящие push с сервера (появятся в рабочей версии).
self.addEventListener('push', (e) => {
  let data = {};
  try { data = e.data ? e.data.json() : {}; } catch (err) { data = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(data.title || 'AdsLAB', {
    body: data.body || '', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data: { url: data.url || './' }
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) { if ('focus' in c) return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
