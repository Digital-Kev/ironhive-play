// Offline worker. The build fills in the version and file list.
const CACHE = 'ironhive-0f28ab3fbdac', FILES = ["./assets/index-B1gmKX53.js","./assets/index-CVljSmMu.css","./assets/intro-B9b6nhBc.js","./assets/mapEditor-DjsfATBW.js","./assets/saira-extra-wdth-normal-Dvqrcqh7.woff2","./assets/saira-latin-ext-wdth-normal-Cv--u6Dq.woff2","./assets/saira-latin-wdth-normal-De57HWA_.woff2","./assets/saira-stencil-one-extra-400-normal-BOIOWy7p.woff2","./assets/saira-stencil-one-latin-400-normal-mIAkKxAr.woff2","./assets/saira-stencil-one-latin-ext-400-normal-CxP9Xlwj.woff2","./assets/saira-stencil-one-vietnamese-400-normal-CoGs7hXa.woff2","./assets/saira-vietnamese-wdth-normal-CSPZOIYf.woff2","./icon-180.png","./icon-192.png","./icon-512.png","./icon.svg","./index.html","./manifest.webmanifest"];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))));
// A new version normally waits until every open copy of the game is closed, so a match never loses its files.
// It takes over at once when the only open page already runs this version, or going offline would bring the old one back.
self.addEventListener('message', (e) => {
  if (e.data?.type !== 'take-over' || !FILES.some((f) => new URL(f, self.registration.scope).href === e.data.script)) return;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((l) => { if (l.length <= 1) return self.skipWaiting(); }));
});
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('ironhive-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  if (r.mode === 'navigate') {
    // Prefer the newest page, but do not wait long for a poor connection.
    const saved = () => caches.open(CACHE).then((c) => c.match('./index.html'));
    e.respondWith(Promise.race([fetch(r).then((x) => (x.ok ? x : Promise.reject(new Error('bad response')))), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 3000))]).catch(() => saved().then((x) => x ?? fetch(r))));
  } else e.respondWith(caches.open(CACHE).then((c) => c.match(r, { ignoreVary: true })).then((x) => x ?? fetch(r)));
});
