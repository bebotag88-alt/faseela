const CACHE = 'faseela-cache-v13';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './trees/bg-day.webp',
  './trees/bg-night.webp',
  './trees/fl-birr.webp',
  './trees/fl-c0.webp',
  './trees/fl-c1.webp',
  './trees/fl-c2.webp',
  './trees/fl-home.webp',
  './trees/fl-sadaqa.webp',
  './trees/fl-study.webp',
  './trees/petal-1.webp',
  './trees/petal-2.webp',
  './trees/tree-1.webp',
  './trees/tree-2.webp',
  './trees/tree-3.webp',
  './trees/tree-4.webp',
  './trees/tree-5.webp',
  './trees/tree-6.webp',
  './trees/tree-7.webp',
  './trees/tree-pale.webp',
  './trees/tree-wilt.webp'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = req.url;
  // Bypass cache for Firebase / Google APIs so cloud sync stays live
  if (url.includes('firestore.googleapis.com') || url.includes('identitytoolkit.googleapis.com') || url.includes('securetoken.googleapis.com') || url.includes('gstatic.com/firebasejs')) {
    return;
  }
  const isHTML = req.mode === 'navigate' || url.endsWith('.html') || new URL(url).pathname === '/';
  if (isHTML) {
    e.respondWith(
      fetch(req).then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(req, clone));
        }
        return res;
      }).catch(() => caches.match(req).then(c => c || caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(cached => cached || fetch(req).then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(req, clone));
      }
      return res;
    }).catch(() => cached))
  );
});
