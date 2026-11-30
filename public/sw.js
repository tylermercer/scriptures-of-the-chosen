// Service worker: network-first for pages and for files served as-is from
// public/ (manifest, icons, favicon), cache-first only for Astro's
// content-hashed build output under /_astro/, whose URLs change whenever their
// bytes do. So updating the PWA assets doesn't need a VERSION bump: online
// visitors always get the current files, and the cache is only an offline
// fallback. Bump VERSION only to throw away every cache on the next activation.
const VERSION = "v2";
const ASSET_CACHE = `assets-${VERSION}`;
const PAGE_CACHE = `pages-${VERSION}`;

// Same-origin paths that should never be served from the cache.
const BYPASS_PATHS = ["/api/", "/beacon.min.js", "/sw.js"];

self.addEventListener("install", () => {
	self.skipWaiting();
});

self.addEventListener("activate", (event) => {
	event.waitUntil(
		(async () => {
			const keep = new Set([ASSET_CACHE, PAGE_CACHE]);
			const keys = await caches.keys();
			await Promise.all(
				keys.filter((key) => !keep.has(key)).map((key) => caches.delete(key)),
			);
			await self.clients.claim();
		})(),
	);
});

self.addEventListener("fetch", (event) => {
	const { request } = event;
	if (request.method !== "GET") return;

	const url = new URL(request.url);
	if (url.origin !== self.location.origin) return;
	if (BYPASS_PATHS.some((p) => url.pathname.startsWith(p))) return;

	if (
		request.mode === "navigate" ||
		request.destination === "document" ||
		// Translation fragments, fetched by pages
		url.pathname.startsWith("/fragments/")
	) {
		event.respondWith(networkFirst(event, request, PAGE_CACHE, { ignoreSearch: true }));
	} else if (url.pathname.startsWith("/_astro/")) {
		event.respondWith(cacheFirst(event, request));
	} else {
		// Unhashed files from public/: their URLs stay the same when they change.
		event.respondWith(networkFirst(event, request, ASSET_CACHE));
	}
});

async function cacheFirst(event, request) {
	const cache = await caches.open(ASSET_CACHE);
	const cached = await cache.match(request);
	if (cached) return cached;

	const response = await fetch(request);
	if (response.ok) {
		event.waitUntil(cache.put(request, response.clone()));
	}
	return response;
}

async function networkFirst(event, request, cacheName, matchOptions) {
	const cache = await caches.open(cacheName);
	try {
		const response = await fetch(request);
		if (response.ok) {
			event.waitUntil(cache.put(request, response.clone()));
		}
		return response;
	} catch (err) {
		const cached = await cache.match(request, matchOptions);
		if (cached) return cached;
		throw err;
	}
}
