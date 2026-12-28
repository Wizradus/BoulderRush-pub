// Built with the same fingerprint as every precached asset.
const RELEASE = 'r-467de2781168249f07f9282b';
const SCOPE = self.registration.scope;
const PREFIX = 'boulderrush:' + SCOPE + ':';
const CACHE = PREFIX + RELEASE;
const INDEX = new URL('./index.html', SCOPE).href;
const PRECACHE = ["./index.html","./manifest.webmanifest","./src/r-467de2781168249f07f9282b/audio.js","./src/r-467de2781168249f07f9282b/config.js","./src/r-467de2781168249f07f9282b/game.js","./src/r-467de2781168249f07f9282b/geometry.js","./src/r-467de2781168249f07f9282b/gravity-deck.js","./src/r-467de2781168249f07f9282b/hud.js","./src/r-467de2781168249f07f9282b/i18n.js","./src/r-467de2781168249f07f9282b/input.js","./src/r-467de2781168249f07f9282b/items.js","./src/r-467de2781168249f07f9282b/levels.js","./src/r-467de2781168249f07f9282b/main.js","./src/r-467de2781168249f07f9282b/pwa.js","./src/r-467de2781168249f07f9282b/reachability.js","./src/r-467de2781168249f07f9282b/renderer.js","./styles/r-467de2781168249f07f9282b/game.css","./icons/r-467de2781168249f07f9282b/icon-192.png","./icons/r-467de2781168249f07f9282b/icon-512.png","./icons/r-467de2781168249f07f9282b/maskable-512.png","./icons/r-467de2781168249f07f9282b/apple-touch-icon.png"].map(path => new URL(path, SCOPE).href);
const assets = new Set(PRECACHE);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try {
      // Only activate a complete release. A host/CDN may temporarily serve
      // HTML from the previous release while deploying new files.
      const index = await fetch(INDEX, {cache:'reload'});
      if (!index.ok || !(await index.clone().text()).includes('data-build="' + RELEASE + '"')) {
        throw new Error('Release HTML not available yet');
      }
      await cache.put(INDEX, index);
      await Promise.all(PRECACHE.filter(url => url !== INDEX).map(async url => {
        const response = await fetch(url, {cache:'reload'});
        if (!response.ok) throw new Error('Missing release asset: ' + url);
        if (url.endsWith('/manifest.webmanifest') && !(await response.clone().text()).includes(RELEASE)) {
          throw new Error('Release manifest not available yet');
        }
        await cache.put(url, response);
      }));
      await self.skipWaiting();
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(name => name.startsWith(PREFIX) && name !== CACHE)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(SCOPE)) return;
  const url = new URL(request.url);
  const scope = new URL(SCOPE);
  if (request.mode === 'navigate' && (url.pathname === scope.pathname || url.pathname === new URL(INDEX).pathname)) {
    // Network first for updates; the cached HTML remains the atomic offline
    // release, instead of mixing new HTML with old (unavailable) modules.
    event.respondWith((async () => {
      try {
        const response = await fetch(request, {cache:'no-cache'});
        if (response.ok) return response;
      } catch { /* offline */ }
      return (await caches.open(CACHE)).match(INDEX);
    })());
  } else if (assets.has(request.url)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      if (url.pathname.endsWith('/manifest.webmanifest')) {
        try {
          const response = await fetch(request, {cache:'no-cache'});
          if (response.ok) return response;
        } catch { /* offline */ }
      }
      return await cache.match(request) || fetch(request);
    })());
  }
});
