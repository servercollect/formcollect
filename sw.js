/* Form Collect – service worker: guarda la app en el teléfono para abrirla sin señal.
   La página se busca primero en internet (así llegan las actualizaciones) y, si no hay señal, se usa la copia guardada. */
const CACHE = 'formcollect07-202612181700';   // prefijo propio: puede convivir con la v0.6 en el mismo github.io
const ARCHIVOS = ['./', './index.html', './config.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('formcollect07-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;   // la API de Apps Script no se toca
  e.respondWith(
    // HTML y JS: siempre se revisa la versión publicada (sin la copia del navegador de hasta 10 minutos)
    fetch(req, { cache: 'no-cache' }).then(res => {
      if (res.ok) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true })
      .then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)))
  );
});
