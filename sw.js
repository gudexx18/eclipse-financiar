// ECLIPSE · Financiar — păstrează doar pagina de pornire și pictogramele, ca aplicația să se deschidă repede.
// Datele vin mereu live din Google (nu se salvează nimic din aplicație aici).
var CACHE = "eclipse-financiar-v1";
var SHELL = ["./", "index.html", "manifest.webmanifest", "icon-512.png", "apple-touch-icon.png", "favicon-48.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  // Întâi rețeaua (ca să ia mereu versiunea nouă), apoi copia salvată.
  e.respondWith(fetch(e.request).then(function (r) {
    var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request.mode === "navigate" ? "index.html" : e.request, copy); });
    return r;
  }).catch(function () {
    return caches.match(e.request.mode === "navigate" ? "index.html" : e.request);
  }));
});
