const CACHE = "rpsc-master-v6-deep-2026";
const ASSETS = ["./", "./index.html", "./config.js", "./app_engine.js", "./data/content.json", "./manifest.json", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || e.request.url.includes("supabase.co") || e.request.url.includes("/api/gemini")) return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    if (res && res.status === 200) {
      const cp = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, cp));
    }
    return res;
  }).catch(() => caches.match("./index.html"))));
});
