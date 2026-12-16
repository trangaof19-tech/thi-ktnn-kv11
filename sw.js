/* Thi KTNN - service worker (daf2ba0474) */
const CACHE = 'thiktnn-daf2ba0474';
const FONTS = 'thiktnn-fonts';   // phông chữ / thư viện: giữ qua các lần cập nhật
const SHELL = ['./', './index.html', './quantri.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== FONTS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;                                   // gọi máy chủ thi: luôn đi thẳng mạng
  const url = new URL(req.url);
  if (url.origin === location.origin) {                               // khung app: mở ngay bản đã lưu; có bản mới thì sw.js đổi -> trang tự tải lại
    e.respondWith(caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true })).then(r => r || fetch(req, { cache: 'no-cache' })
      .catch(() => caches.match('./index.html'))));
  } else if (/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com/.test(url.host)) {   // phông chữ, thư viện
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(n => { const c = n.clone(); caches.open(FONTS).then(x => x.put(req, c)); return n; })));
  }
});
