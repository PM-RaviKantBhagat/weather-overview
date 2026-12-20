// Weather Overview service worker: app shell works offline; weather is network-first with the last copy as fallback.
// It also runs rain and AQI alerts for the home city (on open, and in the background where the browser allows).
importScripts('/insights.js');
const VERSION = 'wo-v3';
const META = 'wo-meta';
const SHELL = ['/', '/index.html', '/insights.js', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== META).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Weather data: always try the network; offline, serve the last saved response.
  if (url.origin === location.origin && url.pathname.startsWith('/api/')) {
    e.respondWith(fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || new Response(JSON.stringify({ error: { code: 'OFFLINE', message: "You're offline and this city isn't saved yet.", retryable: true } }), { status: 503, headers: { 'Content-Type': 'application/json' } }))));
    return;
  }

  // Page loads: network first so updates show, cached page when offline.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((res) => { const copy = res.clone(); caches.open(VERSION).then((c) => c.put('/index.html', copy)); return res; }).catch(() => caches.match('/index.html')));
    return;
  }

  // App files: network first (so updates land), cache when offline. Icons and fonts: cache first.
  if (url.origin === location.origin && (url.pathname === '/insights.js' || url.pathname.startsWith('/i18n/'))) {
    e.respondWith(fetch(req).then((res) => { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); return res; }).catch(() => caches.match(req)));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
    return res;
  })));
});

// ---------- alerts ----------
const readMeta = async (key) => { const r = await (await caches.open(META)).match('/__' + key); return r ? r.json() : null; };
const writeMeta = async (key, val) => (await caches.open(META)).put('/__' + key, new Response(JSON.stringify(val), { headers: { 'Content-Type': 'application/json' } }));

async function checkAlerts() {
  const home = await readMeta('home');
  if (!home?.q || self.Notification?.permission !== 'granted') return;
  await WO.load(home.lang || 'en');
  const api = WO.langInfo(home.lang).api;
  const res = await fetch('/api/weather?view=summary&q=' + encodeURIComponent(home.q) + (api ? '&lang=' + api : ''));
  if (!res.ok) return;
  const s = await res.json();
  const t = WO.translator(home.lang || 'en');
  const sent = (await readMeta('sent')) || {};
  const day = String(s.localTime || '').slice(0, 10);
  const out = [];
  // At most one rain alert per rainy hour, and one bad-air alert per day.
  if (s.rainSoon && !sent['rain:' + s.rainSoon.date + s.rainSoon.time]) {
    sent['rain:' + s.rainSoon.date + s.rainSoon.time] = 1;
    out.push({ tag: 'rain', body: t('n_rain', { t: WO.hourText(s.rainSoon.time, home.lang), x: s.name, p: s.rainSoon.chance }) });
  }
  if (s.aqi > 150 && !sent['aqi:' + day]) {
    sent['aqi:' + day] = 1;
    out.push({ tag: 'aqi', body: t('n_aqi', { x: s.name, lbl: t('aqi_' + WO.aqiIndex(s.aqi)), v: s.aqi }) });
  }
  // Keep the record small: drop entries older than about two days.
  const keys = Object.keys(sent);
  if (keys.length > 40) keys.slice(0, keys.length - 40).forEach((k) => delete sent[k]);
  await writeMeta('sent', sent);
  for (const n of out) await self.registration.showNotification('Weather Overview', { body: n.body, tag: n.tag, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', data: { q: home.q } });
}

self.addEventListener('message', (e) => {
  const m = e.data || {};
  if (m.type === 'home') e.waitUntil(writeMeta('home', { q: m.q || null, label: m.label || null, lang: m.lang || 'en' }));
  if (m.type === 'check') e.waitUntil(checkAlerts().catch(() => {}));
});
self.addEventListener('periodicsync', (e) => { if (e.tag === 'wo-alerts') e.waitUntil(checkAlerts().catch(() => {})); });
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = '/?city=' + encodeURIComponent(e.notification.data?.q || '');
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((list) => (list[0] ? list[0].navigate(url).then((c) => c && c.focus()) : self.clients.openWindow(url))));
});
