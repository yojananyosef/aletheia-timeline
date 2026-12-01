/* Aletheia Timeline — service worker (vanilla, sin dependencias).
 *
 * Estrategias:
 * - Navegaciones: network-first con fallback a la última copia cacheada de la
 *   página y, en último caso, al inicio en español.
 * - `/_next/static/**`, imágenes y fuentes: stale-while-revalidate.
 * - Resto del mismo origen: network-first con fallback a caché.
 *
 * El prefijo propio evita borrar las cachés de los otros sitios de Aletheia
 * que comparten el origen yojananyosef.github.io.
 */
const CACHE_PREFIX = 'aletheia-timeline-v1';
const PAGES_CACHE = `${CACHE_PREFIX}-pages`;
const ASSETS_CACHE = `${CACHE_PREFIX}-assets`;

// El worker vive en /<repo>/sw.js; el scope da la base real y las rutas
// funcionan igual en GitHub Pages que en un dominio raíz.
const BASE = new URL(self.registration.scope).pathname.replace(/\/$/, '');

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches
            .open(PAGES_CACHE)
            .then((cache) => cache.addAll([`${BASE}/es/`, `${BASE}/en/`]))
            .then(() => self.skipWaiting()),
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys
                        .filter(
                            (key) =>
                                key !== PAGES_CACHE &&
                                key !== ASSETS_CACHE &&
                                key.startsWith('aletheia-timeline-'),
                        )
                        .map((key) => caches.delete(key)),
                ),
            )
            .then(() => self.clients.claim()),
    );
});

async function networkFirst(request, cacheName, fallbackUrl) {
    const cache = await caches.open(cacheName);
    try {
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone());
        return response;
    } catch {
        const hit = await cache.match(request);
        if (hit) return hit;
        if (fallbackUrl) {
            const fallback = await cache.match(fallbackUrl);
            if (fallback) return fallback;
        }
        throw new Error('sin conexión y sin copia en caché');
    }
}

async function staleWhileRevalidate(request, cacheName) {
    const cache = await caches.open(cacheName);
    const hit = await cache.match(request);
    const network = fetch(request).then((response) => {
        if (response.ok) cache.put(request, response.clone());
        return response;
    });
    return hit ?? network;
}

self.addEventListener('fetch', (event) => {
    const { request } = event;
    if (request.method !== 'GET') return;
    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;

    if (request.mode === 'navigate') {
        event.respondWith(
            networkFirst(request, PAGES_CACHE, `${BASE}/es/`),
        );
        return;
    }
    if (
        url.pathname.startsWith(`${BASE}/_next/static/`) ||
        url.pathname.startsWith(`${BASE}/images/`) ||
        url.pathname === `${BASE}/favicon.ico`
    ) {
        event.respondWith(staleWhileRevalidate(request, ASSETS_CACHE));
        return;
    }
    event.respondWith(networkFirst(request, ASSETS_CACHE, null));
});
