// Guarda l'app al mòbil perquè s'òbriga encara que no hi haja connexió.
const VERSIO = 'coses-v1';
const FITXERS = ['./', 'index.html', 'manifest.webmanifest', 'icona-180.png', 'icona-192.png', 'icona-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSIO).then(c => c.addAll(FITXERS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  // L'horari es guarda a part ('coses-horari') i no s'esborra en actualitzar l'app.
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSIO && k !== 'coses-horari').map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(r => { const c = r.clone(); caches.open(VERSIO).then(ca => ca.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
