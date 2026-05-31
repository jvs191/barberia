const CACHE_NAME = 'barberia-flow-cache-v1';
const ASSETS_TO_CACHE = [
  './index.html',
  './css/custom.css',
  './js/app.js',
  './manifest.json',
  './assets/images/hero_barber.png',
  './assets/images/service_classic.png',
  './assets/images/service_fade.png',
  './assets/images/service_beard_cut.png',
  './assets/images/service_beard_trim.png',
  './assets/images/service_shave.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).catch(() => {
        // Fallback or silence
      });
    })
  );
});
