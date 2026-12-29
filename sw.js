/* Unruled offline copy. Every version keeps its own complete set of files, so old and new modules never mix.
   Bump V together with version.json and js/app.js; tools check it (node nastroje/kontrola.mjs). */
const V = "unruled-2.1.0";
const CORE = ["./", "unruled.css", "manifest.webmanifest", "manifest.cs.webmanifest", "js/app.js", "js/diorama.js", "js/figurka.js", "js/ikony.js", "js/karty.js", "js/kresba.js", "js/mapa.js", "js/mluva.js", "js/nacitani.js", "js/papir.js", "js/postup.js", "js/pribehy.js", "js/sim.js", "js/svet.js", "js/texty.js", "js/three.js", "js/tvary.js", "js/vzhledy.js", "pisma/alegreya-latin-800-normal.woff2", "pisma/alegreya-latin-ext-800-normal.woff2", "pisma/alegreya-sans-latin-500-italic.woff2", "pisma/alegreya-sans-latin-500-normal.woff2", "pisma/alegreya-sans-latin-800-normal.woff2", "pisma/alegreya-sans-latin-ext-500-italic.woff2", "pisma/alegreya-sans-latin-ext-500-normal.woff2", "pisma/alegreya-sans-latin-ext-800-normal.woff2", "icons/hrot-star.svg", "icons/brana.webp", "icons/logo.svg", "icons/favicon-32.png", "icons/favicon-64.png", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("unruled-") && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async (c) => await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === "navigate" ? await c.match("./") : null) || fetch(e.request)));
});
