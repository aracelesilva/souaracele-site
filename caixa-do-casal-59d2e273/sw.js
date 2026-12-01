const C = "cdc-v14";
self.addEventListener("install", (e) => e.waitUntil(caches.open(C).then((c) => c.addAll(["./", "index.html", "manifest.json", "icone.svg"].map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
// páginas e o arquivo de versão vêm sempre da internet, sem a cópia guardada pelo navegador; sem internet, usa a cópia do app
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  const fresco = e.request.mode === "navigate" || u.pathname.endsWith(".html") || u.pathname.endsWith("/") || u.pathname.endsWith("versao.txt");
  const req = fresco ? new Request(u.origin + u.pathname, { cache: "no-store", credentials: "same-origin" }) : e.request;
  e.respondWith(fetch(req).then((r) => { if (r.ok && !u.pathname.endsWith("versao.txt")) { const cp = r.clone(); caches.open(C).then((c) => c.put(fresco ? u.origin + u.pathname : e.request, cp)); } return r; })
    .catch(() => caches.match(fresco ? u.origin + u.pathname : e.request).then((m) => m || caches.match("index.html"))));
});
