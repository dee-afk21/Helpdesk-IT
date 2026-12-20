// Service worker IT Helpdesk. Naikkan VERSION setiap upload perubahan frontend.
const VERSION = 'hd-v2.4';
const SHELL = [
  './', './index.html', './admin.html', './config.js', './pwa.js',
  './manifest.webmanifest', './admin.webmanifest',
  './icons/icon-192.png', './icons/admin-icon-192.png', './icons/apple-touch-icon.png', './icons/admin-apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  // API (POST ke Apps Script) & request lain selain GET tidak pernah di-cache: data tiket selalu langsung dari server.
  if (req.method !== 'GET' || req.url.includes('script.google.com')) return;
  const url = new URL(req.url);

  if (url.origin === location.origin) {
    // Halaman & file sendiri: ambil versi terbaru dari jaringan, pakai cache saat offline.
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match(req.mode === 'navigate' ? './index.html' : req))));
    return;
  }

  // CDN (Tailwind, Google Fonts): pakai cache dulu, perbarui di belakang layar.
  e.respondWith(caches.open(VERSION).then(async c => {
    const cached = await c.match(req);
    const net = fetch(req).then(res => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }).catch(() => cached);
    return cached || net;
  }));
});
