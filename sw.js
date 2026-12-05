const CACHE_NAME = 'qroom-v3';
const FILES_TO_CACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/qroom.css',
  './js/qroom.js',
  './js/idb-index-min.js',
  './js/zxing-index.js',
  './json/contactpersons.json',
  './json/rooms.json',
  './imgs/appicon-128.png',
  './imgs/appicon-144.png',
  './imgs/appicon-152.png',
  './imgs/appicon-192.png',
  './imgs/appicon-256.png',
  './imgs/appicon-512.png',
  './generator/index.html',
  './generator/qrcode.min.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (
            response &&
            response.status === 200 &&
            event.request.url.startsWith(self.location.origin)
          ) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});
