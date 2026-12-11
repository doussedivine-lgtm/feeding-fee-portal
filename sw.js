const CACHE_NAME = 'feeding-fee-v14';
const ASSETS = [
    './',
    './index.html',
    './school.html',
    './admin.html',
    './class-login.html',
    './teacher.html',
    './styles.css',
    './db.js',
    './script.js',
    './manifest.json',
    './icon.png',
    'https://unpkg.com/dexie@4.0.4/dist/dexie.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/webfonts/fa-solid-900.woff2',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/webfonts/fa-regular-400.woff2'
];

// Cache each file separately so one missing file can't break the install
self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME).then((c) => Promise.allSettled(ASSETS.map((a) => c.add(a))))
    );
    self.skipWaiting();
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
        )
    );
    self.clients.claim();
});

// Open instantly from cache (works offline), and refresh the cache in the background
self.addEventListener('fetch', (e) => {
    const req = e.request;
    if (req.method !== 'GET') return;
    e.respondWith(
        caches.match(req, { ignoreSearch: true }).then((cached) => {
            const network = fetch(req)
                .then((res) => {
                    if (res && res.status === 200) {
                        const copy = res.clone();
                        caches.open(CACHE_NAME).then((c) => c.put(req, copy));
                    }
                    return res;
                })
                .catch(() => cached || (req.mode === 'navigate' ? caches.match('./index.html') : undefined));
            return cached || network;
        })
    );
});