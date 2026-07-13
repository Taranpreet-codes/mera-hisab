const CACHE_NAME = "mera-hisaab-v105";

const urlsToCache = [
    "/",
    "/index.html",
    "/css/main.css",
    "/js/app.js",
    "/js/auth.js",
    "/js/budgets.js",
    "/js/goals.js",
    "/js/loans.js",
    "/js/settings.js",
    "/js/analytics.js",
    "/js/utils.js",
    "/js/theme.js",
    "/js/balancesheet.js",
    "/js/transactions.js",
    "/js/dashboard.js",
    "/manifest.json"
];

self.addEventListener("install", event => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(urlsToCache);
        })
    );
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cache => {
                    if (cache !== CACHE_NAME) {
                        console.log("Service Worker: Clearing Old Cache", cache);
                        return caches.delete(cache);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// Network First, Fallback to Cache
self.addEventListener("fetch", event => {
    event.respondWith(
        fetch(event.request)
            .then(response => {
                // Update cache dynamically with the fresh asset
                if (response && response.status === 200 && response.type === 'basic') {
                    const responseToCache = response.clone();
                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(event.request, responseToCache);
                    });
                }
                return response;
            })
            .catch(() => {
                // If offline or network error, serve from cache
                return caches.match(event.request);
            })
    );
});