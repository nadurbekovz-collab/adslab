// Офлайн-кэш AdsLAB. При каждом обновлении приложения меняйте VERSION.
const VERSION = 'adslab-v8';
const ASSETS = [
  "./",
  "index.html",
  "styles.css",
  "data.js",
  "app.js",
  "vhod.js",
  "icons/vhod.webp",
  "icons/vhod-m.webp",
  "manifest.webmanifest",
  "icons/cab2-touch-180.png",
  "icons/cab2-64.png",
  "icons/cab2-192.png",
  "icons/cab2-512.png",
  "icons/cab2-maskable-512.png",
  "icons/logo3d-full-dark.svg",
  "icons/logo3d-full.svg",
  "icons/logo3d-header.svg",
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

// Страница, скрипты и стили: сначала из сети (чтобы обновления приходили сразу), без сети из кэша.
// Картинки и шрифты: сначала из кэша.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  const fresh = req.mode === 'navigate' || /\.(js|css|html|webmanifest)$/.test(url.pathname) || url.pathname.endsWith('/');
  e.respondWith(caches.open(VERSION).then(async (cache) => {
    const hit = await cache.match(req, { ignoreSearch: true });
    const net = fetch(req, fresh ? { cache: 'no-cache' } : undefined)
      .then((res) => { if (res.ok) cache.put(req, res.clone()); return res; });
    if (fresh) return net.catch(() => hit || Response.error());
    if (hit) { e.waitUntil(net.then(() => undefined, () => undefined)); return hit; }
    return net;
  }));
});

// Настоящие push с сервера (появятся в рабочей версии).
self.addEventListener('push', (e) => {
  let data = {};
  try { data = e.data ? e.data.json() : {}; } catch (err) { data = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(data.title || 'AdsLAB', {
    body: data.body || '', icon: 'icons/cab2-192.png', badge: 'icons/cab2-192.png', data: { url: data.url || './' }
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
