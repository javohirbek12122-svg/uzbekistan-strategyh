const CACHE_NAME = "talqerin-static-v26";
const SCOPE_URL = self.registration.scope;
const APP_SHELL = [
  new URL("./", SCOPE_URL).href,
  new URL("manifest.webmanifest", SCOPE_URL).href,
  new URL("icon.svg", SCOPE_URL).href,
  new URL("talqerin_core.wasm", SCOPE_URL).href,
  new URL("talqerin-studio-card.svg", SCOPE_URL).href,
  new URL("command-center-room.svg", SCOPE_URL).href,
  new URL("talqerin-visual-atlas.webp", SCOPE_URL).href
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(
      APP_SHELL.map((url) => cache.add(url).catch(() => undefined))
    );
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => (key.startsWith("nova-static-") || key.startsWith("yarqivo-static-") || key.startsWith("talqerin-static-")) && key !== CACHE_NAME)
        .map((key) => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const requestUrl = new URL(request.url);
  const scopePath = new URL(SCOPE_URL).pathname;

  // Never cache cross-origin APIs, authentication, or contact form submissions.
  if (requestUrl.origin !== self.location.origin) return;
  if (!requestUrl.pathname.startsWith(scopePath)) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const shellUrl = new URL("./", SCOPE_URL).href;
      const partnerDeskPath = new URL("partner-desk/", SCOPE_URL).pathname;
      const isPartnerDesk = requestUrl.pathname.startsWith(partnerDeskPath);
      const cacheKey = isPartnerDesk ? request : shellUrl;
      try {
        const response = await fetch(request, { cache: "no-cache" });
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(cacheKey, response.clone());
        }
        return response;
      } catch {
        const cached = await caches.match(cacheKey);
        if (cached) return cached;
        if (isPartnerDesk) {
          return new Response("Partner Desk is offline. Reconnect and try again.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" }
          });
        }
        return new Response(
          "TALQERIN is offline. Reconnect to the internet and try again.",
          { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } }
        );
      }
    })());
    return;
  }

  if (requestUrl.pathname.includes("/assets/") ||
      requestUrl.pathname.endsWith("/manifest.webmanifest") ||
      requestUrl.pathname.endsWith("/icon.svg") ||
      requestUrl.pathname.endsWith("/talqerin_core.wasm") ||
      requestUrl.pathname.endsWith("/talqerin-studio-card.svg") ||
      requestUrl.pathname.endsWith("/command-center-room.svg") ||
      requestUrl.pathname.endsWith("/talqerin-visual-atlas.webp") ||
      requestUrl.pathname.endsWith("/world-countries-110m.json")) {
    event.respondWith((async () => {
      const cached = await caches.match(request);
      if (cached) return cached;

      const response = await fetch(request);
      if (response.ok && response.type === "basic") {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
      }
      return response;
    })());
  }
});
