/**
 * File: sw.js
 * Purpose: Serve the site from the device. VERSION and FILES are filled in by tools/build_site.py.
 * Author: Colile
 */
const VERSION = "0.2-47196b78";
const FILES = ["./", "about.html", "beta.html", "caught.html", "css/app.css", "css/theme.css", "data/model.json", "data/results.json", "data/rules.json", "icons/icon-192.png", "icons/icon-512.png", "index.html", "js/about.js", "js/answer.js", "js/beta.js", "js/checker/check.js", "js/checker/rules.js", "js/checker/signs.js", "js/checker/sites.js", "js/checker/text.js", "js/common.js", "js/feedback.js", "js/home.js", "js/load.js", "js/offline.js", "js/signs.js", "manifest.webmanifest", "signs.html", "data/version.json"];
const PREFIX = "scam-checker-";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(PREFIX + VERSION).then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: "reload" })))));
});

self.addEventListener("activate", (event) => {
  const old = (names) => names.filter((name) => name.startsWith(PREFIX) && name !== PREFIX + VERSION);
  event.waitUntil(caches.keys().then((names) => Promise.all(old(names).map((name) => caches.delete(name)))).then(() => self.clients.claim()));
});

self.addEventListener("message", (event) => {
  if (event.data === "use now") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(caches.open(PREFIX + VERSION).then((cache) => cache.match(request, { ignoreSearch: true })).then((saved) => saved ?? fetch(request)));
});
