// Service worker: maakt Schaakhelden offline speelbaar zodra het spel via
// HTTPS wordt aangeboden (bijv. GitHub Pages). Via gewoon http op het
// thuisnetwerk doet de browser niets met dit bestand — dat is oké.
// Nieuwe versie uitbrengen? Verhoog het nummer hieronder.
const CACHE = 'schaakhelden-v2';

const FILES = [
  '.',
  'index.html',
  'css/style.css',
  'manifest.json',
  'js/app.js', 'js/board.js', 'js/characters.js', 'js/config.js',
  'js/feedback.js', 'js/pieces.js', 'js/puzzle-engine.js', 'js/puzzles.js',
  'js/sound.js', 'js/lib/chess.js',
  'assets/fonts/PixelifySans.ttf',
  'assets/icon-192.png', 'assets/icon-512.png',
  'assets/sprites/chess.png', 'assets/sprites/talking.png',
  'assets/sprites/pointing.png', 'assets/sprites/jump-up.png',
  'assets/sprites/jump-peak.png', 'assets/sprites/idle-pair.png',
  'assets/sprites/happy-ward.png', 'assets/sprites/happy-eleanor.png',
  'assets/sprites/sad-ward.png', 'assets/sprites/sad-eleanor.png',
  'assets/sprites/surprised-ward.png', 'assets/sprites/surprised-eleanor.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Eerst cache, dan netwerk — en wat van het netwerk komt gaat de cache in.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(
      (hit) => hit ||
        fetch(e.request).then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
          return res;
        })
    )
  );
});
