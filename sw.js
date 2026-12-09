/* Ancien service worker de la racine : l'app Toujours Positif vit maintenant dans /tp/.
 * Ce fichier se désinstalle seul et vide uniquement les anciens caches de Toujours Positif. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("toujours-positif-")).map((k) => caches.delete(k))))
      .then(() => self.registration.unregister())
      .then(() => self.clients.matchAll({ type: "window" }))
      .then((cs) => cs.forEach((c) => c.navigate(c.url)))
  );
});
