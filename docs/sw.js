/* ########################################################################################
   DIGITAL TOURISM ENHANCEMENT FOR LESOTHO: sw.js (service worker, for offline use)
   The browser runs this in the background. It keeps copies of:
   1. the app files (index.html, app.js, style.css): newest copy when online, saved copy offline
   2. map pictures (tiles) and place photos: saved the first time they are seen
   3. road routes and fonts: newest when online, saved copy offline
   The data (trips, stay requests) is kept by app.js itself (see saveOfflineCopy).
   Logging in, saving and requests are never cached: they always need internet.
   Change VERSION when you change this file, so phones pick up the new one.
   ######################################################################################## */

var VERSION = "2026-12-23b";
var SHELL_CACHE = "dte-shell-" + VERSION;
var TILE_CACHE = "dte-tiles";
var PHOTO_CACHE = "dte-photos";
var DATA_CACHE = "dte-data";

// Most items each cache may hold (the oldest are removed first).
var LIMITS = { "dte-tiles": 3000, "dte-photos": 400, "dte-data": 300 };

var SHELL_FILES = ["./", "./index.html", "./app.js", "./style.css", "./manifest.webmanifest", "./icon.svg"];

// Install: save the app files. A missing file does not stop the rest.
self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(function (cache) {
      return Promise.all(
        SHELL_FILES.map(function (url) {
          return cache.add(url).catch(function () {});
        }),
      );
    }),
  );
  self.skipWaiting();
});

// Activate: remove app files saved by older versions.
self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches
      .keys()
      .then(function (keys) {
        return Promise.all(
          keys
            .filter(function (key) {
              return key.indexOf("dte-shell-") === 0 && key !== SHELL_CACHE;
            })
            .map(function (key) {
              return caches.delete(key);
            }),
        );
      })
      .then(function () {
        // The app has only the Standard map now: remove saved Terrain / Satellite pictures.
        return caches.open(TILE_CACHE).then(function (cache) {
          return cache.keys().then(function (keys) {
            return Promise.all(
              keys
                .filter(function (req) {
                  return !/tile\.openstreetmap/.test(req.url);
                })
                .map(function (req) {
                  return cache.delete(req);
                }),
            );
          });
        });
      })
      .then(function () {
        return self.clients.claim();
      }),
  );
});

// Keeps a cache under its limit by removing the oldest items.
function trim(cacheName) {
  var max = LIMITS[cacheName];
  if (!max) return;
  caches.open(cacheName).then(function (cache) {
    cache.keys().then(function (keys) {
      if (keys.length <= max) return;
      keys.slice(0, keys.length - max).forEach(function (key) {
        cache.delete(key);
      });
    });
  });
}

// Saved copy first; download only if there is none (map pictures, photos).
function cacheFirst(request, cacheName) {
  return caches.open(cacheName).then(function (cache) {
    return cache.match(request).then(function (hit) {
      if (hit) return hit;
      return fetch(request).then(function (response) {
        // Pictures from other sites come back "opaque" (status 0); they can still be kept.
        if (response.ok || response.type === "opaque") {
          cache.put(request, response.clone());
          trim(cacheName);
        }
        return response;
      });
    });
  });
}

// Newest copy first; the saved copy if there is no internet (app files, routes).
function networkFirst(request, cacheName, matchOptions) {
  return fetch(request)
    .then(function (response) {
      if (response.ok) {
        var copy = response.clone();
        caches.open(cacheName).then(function (cache) {
          cache.put(request, copy);
          trim(cacheName);
        });
      }
      return response;
    })
    .catch(function () {
      return caches.match(request, matchOptions).then(function (hit) {
        if (hit) return hit;
        // An app page opened offline gets the saved index.html.
        if (request.mode === "navigate") return caches.match("./index.html", { ignoreSearch: true });
        return Response.error();
      });
    });
}

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") return; // saving, logging in: always online
  var url = new URL(request.url);

  // Supabase data and logins: never cached here (app.js keeps its own offline copy).
  if (url.pathname.indexOf("/rest/v1/") !== -1 || url.pathname.indexOf("/auth/v1/") !== -1) return;

  // The app's own files (app.js?v=..., style.css?v=...): newest first, saved copy offline.
  if (url.origin === self.location.origin) {
    event.respondWith(networkFirst(request, SHELL_CACHE, { ignoreSearch: true }));
    return;
  }

  // Map pictures.
  if (/tile\.openstreetmap/.test(url.hostname)) {
    event.respondWith(cacheFirst(request, TILE_CACHE));
    return;
  }

  // Place photos (Supabase storage) and other pictures.
  if (url.pathname.indexOf("/storage/v1/object/public/") !== -1 || request.destination === "image") {
    event.respondWith(cacheFirst(request, PHOTO_CACHE));
    return;
  }

  // Road routes and fonts: newest first, saved copy offline.
  if (/osrm|routing\.openstreetmap|fonts\.(googleapis|gstatic)\.com/.test(url.hostname)) {
    event.respondWith(networkFirst(request, DATA_CACHE));
  }
});
