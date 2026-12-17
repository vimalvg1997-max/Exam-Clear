const CACHE = "rpsc-master-v6.1-2026";
const SHELL = ["./", "./index.html", "./app_engine.js?v=6.1", "./manifest.json?v=6.1", "./icon-192.png?v=6.1", "./icon-512.png?v=6.1"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || e.request.url.includes("supabase.co") || e.request.url.includes("/api/gemini")) return;
  const u = new URL(e.request.url);
  const isShell = u.pathname === "/" || u.pathname.endsWith(".html") || u.pathname.endsWith("app_engine.js") || u.pathname.endsWith("config.js") || u.pathname.endsWith("manifest.json");
  if (isShell) {
    // Network-First for app shell -> guarantees instant updates on refresh, offline fallback if no internet!
    e.respondWith(fetch(e.request).then(res => {
      if (res && res.status === 200) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
      return res;
    }).catch(() => caches.match(e.request).then(h => h || caches.match("./index.html"))));
    return;
  }
  // Cache-First for versioned data/content.json?v=6.1 and PNG icons
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    if (res && res.status === 200) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
    return res;
  })));
});
