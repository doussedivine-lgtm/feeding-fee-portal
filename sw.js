const CACHE_NAME = 'feeding-fee-v10';
const ASSETS = [
    '/',
    '/index.html',
    '/school.html',
    '/admin.html',
    '/class-login.html',
    '/teacher.html',
    '/styles.css',
    '/db.js',
    '/script.js',
    '/manifest.json',
    '/icon.png',
    // External libraries — cached so they work offline after first load
    'https://unpkg.com/dexie@4.0.4/dist/dexie.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/webfonts/fa-solid-900.woff2',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/webfonts/fa-regular-400.woff2'
];

self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)));
    self.skipWaiting();
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
        )
    );
    self.clients.claim();
});

self.addEventListener('fetch', (e) => {
    e.respondWith(caches.match(e.request).then((res) => res || fetch(e.request)));
});