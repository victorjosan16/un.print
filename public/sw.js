// un.print CRM — service worker minimal: cache pentru shell + fallback offline la navigare.
const CACHE = "unprint-v2";
// căi relative la scope-ul SW (merge și sub /un.print/ pe GitHub Pages)
const ROOT = new URL(self.registration.scope).pathname;
const SHELL = ["", "comenzi/", "depozit/", "icon-192.png", "brand/mascot-sm.png"].map((p) => ROOT + p);

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match(ROOT))),
    );
    return;
  }
  if (/\.(png|svg|woff2?|css|js)$/.test(new URL(req.url).pathname)) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy));
      return res;
    })));
  }
});
