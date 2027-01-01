/* REDMET — service worker mínimo: permite instalar el portal como app.
 * Solo guarda los archivos propios del portal (no las apps de Google ni datos).
 * Estrategia "red primero": siempre se usa la versión más reciente si hay internet. */
const CACHE = 'redmet-v17';
const ARCHIVOS = ['./', 'index.html', 'styles.css', 'app.js', 'config.js', 'manifest.webmanifest',
  'img/logo-orotex-blanco.png', 'img/icon-192.png', 'img/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;   // Google y demás: directo
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })   // siempre pregunta al servidor si hay versión nueva (evita el caché del iPhone)
      .then(r => { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
