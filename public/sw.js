// Service worker: cache-first for static assets, network-first for pages.
// Bump VERSION to invalidate all caches.
const VERSION = "v2";
const ASSET_CACHE = `assets-${VERSION}`;
const PAGE_CACHE = `pages-${VERSION}`;

const ASSET_DESTINATIONS = new Set([
	"style",
	"script",
	"font",
	"image",
	"manifest",
]);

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
		event.respondWith(networkFirst(event, request));
	} else if (
		ASSET_DESTINATIONS.has(request.destination) ||
		url.pathname.startsWith("/_astro/")
	) {
		event.respondWith(cacheFirst(event, request));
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

async function networkFirst(event, request) {
	const cache = await caches.open(PAGE_CACHE);
	try {
		const response = await fetch(request);
		if (response.ok) {
			event.waitUntil(cache.put(request, response.clone()));
		}
		return response;
	} catch (err) {
		const cached = await cache.match(request, { ignoreSearch: true });
		if (cached) return cached;
		throw err;
	}
}
