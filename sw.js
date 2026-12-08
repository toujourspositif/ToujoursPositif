/* Service worker Toujours Positif
 * - Pré-cache du « shell » (pages, polices, logos, supabase.js) pour un démarrage instantané et hors ligne.
 * - Pages : réseau d'abord (contenu toujours à jour), cache en secours si pas de connexion.
 * - Fichiers statiques du site : cache d'abord, mis à jour en arrière-plan.
 * - Tout ce qui vient d'ailleurs (Supabase, autres mini-sites) passe directement par le réseau : jamais mis en cache.
 * Pour forcer une mise à jour chez tout le monde, change le numéro de VERSION. */
const VERSION = "v2";
const CACHE = "toujours-positif-" + VERSION;
const SHELL = [
  "./",
  "index.html",
  "passeport.html",
  "manifest.webmanifest",
  "install.js",
  "vendor/supabase.js",
  "fonts/figtree-latin-500-normal.woff2",
  "fonts/figtree-latin-700-normal.woff2",
  "fonts/unbounded-latin-700-normal.woff2",
  "fonts/unbounded-latin-900-normal.woff2",
  "logos/mon-degout.png",
  "logos/palmares.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/apple-touch-icon.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("toujours-positif-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Supabase & co : réseau direct

  // Pages HTML : réseau d'abord, cache en secours
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match("index.html")))
    );
    return;
  }

  // Fichiers statiques : cache d'abord, rafraîchi en arrière-plan
  e.respondWith(
    caches.match(req).then((cached) => {
      const refresh = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || refresh;
    })
  );
});
