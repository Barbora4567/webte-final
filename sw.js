const CACHE_NAME = "zapalky-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./css/styles.css",
  "./data/puzzles.json",
  "./js/script.js",
  "./js/storage.js",
  "./js/sensors.js",
  "./js/game.js",
  "./js/dragdrop.js",
  "./js/recorder.js",
  "./manifest.json",
  "./favicon.png",
  "./img/icon-192.png",
  "./img/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
