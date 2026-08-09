const CACHE = "store-inspect-tablet-v4";
const ASSETS = [
  "./",
  "./index.html",
  "./daily.html",
  "./weekly.html",
  "./master.html",
  "./actions.html",
  "./pest.html",
  "./deadstock.html",
  "./disposal.html",
  "./scorecard.html",
  "./analytics.html",
  "./more.html",
  "./help.html",
  "./audits.html",
  "./audit-runner.html",
  "./audits-data.js",
  "./quiz.html",
  "./spotcheck.html",
  "./app.css",
  "./app.js",
  "./charts.js",
  "./manifest.json",
  "./icon.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && req.url.startsWith(self.location.origin)) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req);
        return cached || caches.match("./index.html");
      })
  );
});
