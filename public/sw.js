// Keep the existing worker URL so returning browsers can upgrade in place.
// Cache only the public app shell for offline use, never account or API data.
const CACHE_VERSION = 'v2026-12-28-pearl';
const STATIC_CACHE = 'emviapp-static-' + CACHE_VERSION;

async function clearAppCaches(keep) {
  const names = await caches.keys();
  await Promise.all(names.filter(name => name !== keep &&
    (/^emviapp-(?:(?:static|images|api)-)?v/.test(name) || name === 'press-logos-v4')
  ).map(name => caches.delete(name)));
}

self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil(clearAppCaches(STATIC_CACHE).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode !== 'navigate' ||
      request.url !== self.location.origin + '/' || request.headers.has('Authorization')) return;

  const response = fetch(request, { cache: 'no-cache' });
  event.waitUntil(response.then(async result => {
    if (!result.ok || result.redirected || !result.headers.get('content-type')?.includes('text/html') ||
        /private|no-store/i.test(result.headers.get('cache-control') || '')) return;
    const copy = result.clone();
    const cache = await caches.open(STATIC_CACHE);
    await cache.put('/', copy);
  }).catch(() => {}));
  event.respondWith(response.catch(async () => {
    const cache = await caches.open(STATIC_CACHE);
    return (await cache.match('/')) || new Response('Offline', { status: 503 });
  }));
});

self.addEventListener('message', event => {
  const port = event.ports[0];
  switch (event.data?.type) {
    case 'SKIP_WAITING': event.waitUntil(self.skipWaiting()); break;
    case 'GET_VERSION': port?.postMessage({ version: CACHE_VERSION }); break;
    case 'CLEAR_CACHE':
      event.waitUntil(clearAppCaches().then(() => port?.postMessage({ cleared: true })));
  }
});
