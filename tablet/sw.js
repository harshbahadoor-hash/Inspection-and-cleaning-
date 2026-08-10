const CACHE = "store-inspect-tablet-v8-4dc728db";
const STATIC_CACHE = "store-inspect-static-v8-4dc728db";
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
  "./alerts.html",
  "./report.html",
  "./search.html",
  "./checklist-export.html",
  "./audits-data.js",
  "./daily-checklist-data.js",
  "./weekly-checklist-data.js",
  "./master-checklist-data.js",
  "./audits/index.json",
  "./quiz.html",
  "./spotcheck.html",
  "./boot.js",
  "./alerts.js",
  "./checklist-pdf.js",
  "./vendor/pdf-lib.min.js",
  "./src/export/checklist-pdf-payload.js",
  "./src/export/checklist-pdf-render.js",
  "./src/export/checklist-print.js",
  "./src/export/photo-resolver.js",
  "./src/export/pdf-labels.js",
  "./src/utils/escape-html.js",
  "./app.css",
  "./app.js",
  "./charts.js",
  "./manifest.json",
  "./icon.svg",
];

const NETWORK_FIRST = ["app.js", "audits-data.js", "daily-checklist-data.js", "weekly-checklist-data.js", "master-checklist-data.js", "checklist-pdf.js", "charts.js", "boot.js", "alerts.js"];
const CACHE_FIRST = ["app.css", "icon.svg", "manifest.json"];

function matchName(url, names) {
  return names.some((n) => url.endsWith("/" + n) || url.endsWith(n));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE && k !== STATIC_CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

async function networkFirst(req) {
  try {
    const res = await fetch(req);
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy));
    }
    return res;
  } catch {
    return (await caches.match(req)) || caches.match("./index.html");
  }
}

async function staleWhileRevalidate(req) {
  const cached = await caches.match(req);
  const fetchPromise = fetch(req)
    .then((res) => {
      if (res && res.ok) caches.open(CACHE).then((c) => c.put(req, res.clone()));
      return res;
    })
    .catch(() => null);
  return cached || (await fetchPromise) || caches.match("./index.html");
}

async function cacheFirst(req) {
  const cached = await caches.match(req);
  if (cached) return cached;
  const res = await fetch(req);
  if (res && res.ok) caches.open(STATIC_CACHE).then((c) => c.put(req, res.clone()));
  return res;
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = req.url;
  event.respondWith(
    (async () => {
      if (matchName(url, NETWORK_FIRST)) return networkFirst(req);
      if (matchName(url, CACHE_FIRST)) return cacheFirst(req);
      if (url.endsWith(".html") || url.endsWith("/")) return staleWhileRevalidate(req);
      return networkFirst(req);
    })()
  );
});

// Background sync stub for future export queue
self.addEventListener("sync", (event) => {
  if (event.tag === "store-export-sync") {
    event.waitUntil(Promise.resolve());
  }
});
