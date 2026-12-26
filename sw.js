/* Unruled offline copy. Every version keeps its own complete set of files, so old and new modules never mix.
   Bump V together with version.json and js/texty.js; tools check it (node nastroje/kontrola.mjs). */
const V = "unruled-1.6.1";
const CORE = ["./", "unruled.css", "manifest.webmanifest", "manifest.cs.webmanifest", "js/app.js", "icons/hrot-star.svg", "icons/nacitani.png", "icons/brana.png", "icons/ohen.png", "icons/kytky.png", "icons/poutnici.png", "js/nacitani.js", "js/uvod.json", "js/sim.js", "js/zivot.js", "js/krajina.js", "js/svet.js", "js/kresby.js", "js/kresby2.js", "js/veci.js", "js/navic.js", "js/texty.js", "js/texty2.js", "js/texty3.js", "js/texty4.js", "js/povahy.js", "js/ciny.js", "js/povahy2.js", "js/texty5.js", "js/prihody.js", "js/okoli.js", "js/texty6.js", "js/texty7.js", "js/zapletky.js", "js/zapletky2.js", "js/okna3.js", "js/okna4.js", "js/mezi.js", "js/mezi2.js", "js/texty8.js", "js/texty9.js", "js/prehled.js", "js/kresby4.js", "js/plany.js", "js/okna2.js", "js/okna.js", "js/kresby3.js", "js/osudy.js", "js/ikony.js", "js/zive.js",
  "pisma/unruled.woff2", "pisma/alegreya-sans-latin-500-normal.woff2", "pisma/alegreya-sans-latin-500-italic.woff2", "pisma/alegreya-sans-latin-800-normal.woff2", "pisma/alegreya-sans-latin-ext-500-normal.woff2", "pisma/alegreya-sans-latin-ext-500-italic.woff2", "pisma/alegreya-sans-latin-ext-800-normal.woff2",
  "icons/favicon.svg", "icons/logo.svg", "icons/favicon-32.png", "icons/favicon-64.png", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("unruled-") && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async (c) => await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === "navigate" ? await c.match("./") : null) || fetch(e.request)));
});
