// Offline worker. The build fills in the version and file list.
const CACHE = 'ironhive-6f065c427a74', FILES = ["./assets/index-BC4O4E-7.js","./assets/index-ygD8_MWq.css","./assets/intro-BRuRLfmE.js","./assets/mapEditor-Cuq1WPyO.js","./assets/saira-extra-wdth-normal-Dvqrcqh7.woff2","./assets/saira-latin-ext-wdth-normal-Cv--u6Dq.woff2","./assets/saira-latin-wdth-normal-De57HWA_.woff2","./assets/saira-stencil-one-extra-400-normal-BOIOWy7p.woff2","./assets/saira-stencil-one-latin-400-normal-mIAkKxAr.woff2","./assets/saira-stencil-one-latin-ext-400-normal-CxP9Xlwj.woff2","./assets/saira-stencil-one-vietnamese-400-normal-CoGs7hXa.woff2","./assets/saira-vietnamese-wdth-normal-CSPZOIYf.woff2","./audio/ability-1.8742a87b.mp3","./audio/boom-1.e9e6c79f.mp3","./audio/boom-2.02fda8ee.mp3","./audio/boom-3.c85964d1.mp3","./audio/boom-4.a3b86210.mp3","./audio/boss-1.22fba2cf.mp3","./audio/boss-2.bcf85252.mp3","./audio/breach-1.ebb73e59.mp3","./audio/breach-2.3b18bdd0.mp3","./audio/built-1.1d552312.mp3","./audio/bullet-1.a0af963c.mp3","./audio/bullet-2.42d3dd5f.mp3","./audio/bullet-3.a1191be0.mp3","./audio/click-1.6edbbeaa.mp3","./audio/death-1.c75b5941.mp3","./audio/death-2.5b0bcc03.mp3","./audio/death-3.34aa31f2.mp3","./audio/death-4.c816d1a9.mp3","./audio/death-5.f8f65113.mp3","./audio/death-6.74808afc.mp3","./audio/deny-1.5c13cf52.mp3","./audio/fall-1.4e076474.mp3","./audio/fall-2.814ee95f.mp3","./audio/fire-1.0f482d07.mp3","./audio/fire-2.e17393c0.mp3","./audio/fire-3.e3a03a93.mp3","./audio/line-1.76c1bc47.mp3","./audio/line-2.3a17e1bb.mp3","./audio/line-3.58e4896d.mp3","./audio/melee-1.38d6bf2d.mp3","./audio/melee-2.581c7e77.mp3","./audio/melee-3.7639cd36.mp3","./audio/melee-4.2722ecda.mp3","./audio/music-battle.4c78d1bc.mp3","./audio/music-boss.1e8c0004.mp3","./audio/music-calm.19f33c47.mp3","./audio/music-menu.01c5c182.mp3","./audio/nova-1.81378bb9.mp3","./audio/nova-2.8be148ab.mp3","./audio/open-1.390cbc6d.mp3","./audio/place-1.3318ec75.mp3","./audio/place-2.e0d604bd.mp3","./audio/place-3.7a64654d.mp3","./audio/rocket-1.10e8dfd2.mp3","./audio/rocket-2.ecb7b641.mp3","./audio/rocket-3.78af02a0.mp3","./audio/sell-1.cc91385a.mp3","./audio/shell-1.0df54b17.mp3","./audio/shell-2.97c00b27.mp3","./audio/shell-3.408d2687.mp3","./audio/upgrade-1.f932ee81.mp3","./audio/wreck-1.fc57432d.mp3","./audio/wreck-2.2793cee9.mp3","./icon-180.png","./icon-192.png","./icon-512.png","./icon.svg","./index.html","./manifest.webmanifest"];
// Sounds have a hash of their content in the name, so an update keeps the ones already stored. One that cannot be fetched is skipped: the game synthesizes it.
const SOUND = /\/audio\/.*\.[0-9a-f]{8}\.mp3$/;
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then(async (c) => {
  await c.addAll(FILES.filter((f) => !SOUND.test(f)).map((f) => new Request(f, { cache: 'reload' })));
  await Promise.allSettled(FILES.filter((f) => SOUND.test(f)).map(async (f) => { const had = await caches.match(f); if (had) await c.put(f, had); else await c.add(f); }));
})));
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
