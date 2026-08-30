const CACHE_NAME = 'khair-ummah-cache-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/images/logo.png',
  './assets/images/banner.png',
  './assets/images/service-ration.png',
  './assets/images/service-education.png',
  './assets/images/service-dispensary.png',
  './assets/images/service-water-filter.png',
  './assets/images/service-ambulance.png',
  './assets/images/service-ghusal-kafan.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((k) => {
          if (k !== CACHE_NAME) {
            return caches.delete(k);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((res) => {
      return res || fetch(e.request).catch(() => caches.match('./index.html'));
    })
  );
});
