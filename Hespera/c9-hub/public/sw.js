/* Cloud9 Hub service worker — push + offline shell */
'use strict';

const CACHE = 'c9-v18';
// '' at domain root, '/c9' under a path prefix — derived from the SW scope
const BASE = new URL(self.registration.scope).pathname.replace(/\/$/, '');
const SHELL = [`${BASE}/`, `${BASE}/style.css`, `${BASE}/app.js`, `${BASE}/manifest.json`];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network-first for everything (data freshness matters); cache fallback for shell.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.pathname.startsWith(`${BASE}/api`)) return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok && SHELL.includes(url.pathname)) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request).then(m => m || caches.match(`${BASE}/`)))
  );
});

self.addEventListener('push', (e) => {
  let data = {};
  try { data = e.data.json(); } catch (_) { data = { title: 'Cloud9 Hub', body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(data.title || 'Cloud9 Hub', {
    body: data.body || '',
    icon: `${BASE}/icons/icon-192.png`,
    badge: `${BASE}/icons/badge-96.png`,
    tag: data.tag || undefined,
    data: { url: data.url || `${BASE}/` },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || `${BASE}/`;
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const c of list) {
        if (c.url.includes(BASE)) { c.focus(); c.navigate(url); return; }
      }
      return clients.openWindow(url);
    })
  );
});
