const CACHE = 'appli-muscu-1gmvpij';
const FICHIERS = ["./","manifest.webmanifest","icone.svg","icone-180.png","icone-192.png","icone-512.png","assets/index-CgZpV9ym.js","assets/index-HcWNp8Gx.css","assets/saira-C4UfZ0g6.woff2"];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys()
  .then((k) => Promise.all(k.filter((x) => x.startsWith('appli-muscu-') && x !== CACHE).map((x) => caches.delete(x))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // La page vient du réseau s'il répond vite, sinon de la copie ; le reste vient de la copie.
  if (e.request.mode === 'navigate') {
    e.respondWith(caches.open(CACHE).then(async (c) => {
      const copie = await c.match('./', { ignoreVary: true });
      const reseau = fetch(e.request).then((r) => { if (r.ok) c.put('./', r.clone()); return r.ok ? r : copie || r; });
      if (!copie) return reseau;
      return Promise.race([reseau.catch(() => copie), new Promise((ok) => setTimeout(() => ok(copie), 2000))]);
    }));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true, ignoreVary: true }).then((r) => r || fetch(e.request)));
});
