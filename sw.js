// غيّر رقم الإصدار عند تعديل ملفات التطبيق ليتحدّث عند المستخدمين
const CACHE = 'gold-calc-v1';
const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  // الأسعار لا تُخزَّن: يتولاها التطبيق ويحفظ آخر سعر بنفسه
  if (url.origin !== location.origin || url.pathname.endsWith('price.json')) return;
  // الشبكة أولاً ثم النسخة المحفوظة، ليصل أي تحديث فوراً ويعمل التطبيق بلا إنترنت
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('index.html')))
  );
});
