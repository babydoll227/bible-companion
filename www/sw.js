/* The Bible Companion service worker. Bump V on every release. */
const V = "bc-v4-2026-12-12";
const FILES = [
  "/", "/index.html", "/privacy.html", "/404.html", "/manifest.json",
  "/css/app.css?v=4", "/js/theme.js", "/js/data.js?v=4", "/js/app.js?v=4",
  "/fonts/fraunces.woff2", "/fonts/fraunces-italic.woff2",
  "/icons/icon-192.png", "/icons/icon-512.png", "/icons/maskable-512.png", "/icons/apple-touch-icon.png",
  "/img/hero-sunrise.webp", "/img/bible-light.webp", "/img/calm-water.webp", "/img/forest-path.webp",
  "/img/grief-tree.webp", "/img/hope-field.webp", "/img/peace-shore.webp", "/img/pray-candle.webp", "/img/sleep-night.webp"
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/")) return;
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then(n => {
      if (n.ok) { const c = n.clone(); caches.open(V).then(x => x.put(r, c)); }
      return n;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match("/index.html"))));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(n => {
    if (n.ok && n.type === "basic") { const c = n.clone(); caches.open(V).then(x => x.put(r, c)); }
    return n;
  })));
});
