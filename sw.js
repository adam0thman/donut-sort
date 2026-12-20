// Change the version when publishing new game files.
const prefix = 'donut-sort-offline-';
const version = prefix + '4';
const files = [
  'quest.html', 'quest.js', 'quest-art.js',
  'orchard.html', 'arcade.html', 'arcade.js', 'bubble.svg', 'patrol.svg',
  'index.html', 'animals.html', 'codebreaker.html', 'donut-sort.html',
  'flags.html', 'match.html', 'math.html', 'pizza.html', 'typing.html',
  'whack.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    await cache.addAll(files.map(file => new Request(file, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter(key => key.startsWith(prefix) && key !== version);
    await Promise.all(old.map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  const scope = self.registration.scope;
  if (event.request.method !== 'GET' || !url.href.startsWith(scope)) return;
  url.search = url.hash = '';
  const file = url.href.slice(scope.length) || 'index.html';
  if (!files.includes(file)) return;
  event.respondWith((async () => {
    const cache = await caches.open(version);
    const saved = await cache.match(file);
    if (saved) return saved;
    const response = await fetch(event.request);
    if (response.ok) await cache.put(file, response.clone());
    return response;
  })());
});
