self.addEventListener("push", (event) => {
  const refill = event.data?.json()?.kind === "refill";
  event.waitUntil(
    self.registration.showNotification("GlycoSaathi", {
      body: refill ? "Review your refill list." : "Check your schedule.",
      tag: refill ? "refill" : "schedule",
      icon: "/favicon.svg",
    }),
  );
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow("/"));
});
// Cache only public assets and the standalone blank shell, never authenticated routes or API responses.
self.addEventListener("install", (e) => e.waitUntil(self.skipWaiting()));
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (event) => {
  const u = new URL(event.request.url);
  if (
    u.origin !== location.origin ||
    event.request.method !== "GET" ||
    !/^\/(?:morning\.webp|dish\d\.webp|favicon\.svg|ocr\/[\w.-]+|offline\.html|bundle\.js|bundle\.css)$/.test(
      u.pathname,
    )
  )
    return;
  event.respondWith(
    (async () => {
      const cache = await caches.open("glyco-public-v2");
      try {
        const r = await fetch(event.request);
        if (r.ok && !r.redirected) await cache.put(event.request, r.clone());
        return r;
      } catch {
        return (await cache.match(event.request)) || Response.error();
      }
    })(),
  );
});
