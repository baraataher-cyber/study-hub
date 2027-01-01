/* دافور · the service worker, and nothing more than the browser needs to treat
   the hub as an installable app: it registers, it takes over quietly, and it
   never caches a byte. Every request goes to the network, so a file that
   changes on the site can never be served from an old copy on a phone. */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function () { /* network, always */ });
