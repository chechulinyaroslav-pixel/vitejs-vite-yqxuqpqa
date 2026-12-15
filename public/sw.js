const CACHE_NAME = 'qvex-cache-v2';
const ASSETS_TO_CACHE = ['/', '/index.html', '/manifest.json', '/icon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

// Приём фоновых Push-уведомлений (работает даже при полностью закрытом приложении)
self.addEventListener('push', (event) => {
  let payload = {
    title: 'QVEX',
    body: 'Новое сообщение',
    badgeCount: 1,
    roomId: null,
  };

  if (event.data) {
    try {
      payload = { ...payload, ...event.data.json() };
    } catch {
      payload.body = event.data.text();
    }
  }

  const count = Number(payload.badgeCount) || 1;

  event.waitUntil(
    Promise.all([
      self.registration.showNotification(payload.title, {
        body: payload.body,
        icon: '/icon.svg',
        badge: '/icon.svg',
        tag: payload.roomId ? `qvex-${payload.roomId}` : 'qvex-msg',
        renotify: true,
        vibrate: [180, 90, 180],
        data: { roomId: payload.roomId },
      }),
      self.registration.setAppBadge
        ? self.registration.setAppBadge(count).catch(() => {})
        : Promise.resolve(),
    ])
  );
});

self.addEventListener('message', (event) => {
  if (!event.data) return;

  if (event.data.type === 'SET_BADGE') {
    const count = Number(event.data.count) || 0;
    if (self.registration && typeof self.registration.setAppBadge === 'function') {
      if (count > 0) {
        self.registration.setAppBadge(count).catch(() => {});
      } else if (typeof self.registration.clearAppBadge === 'function') {
        self.registration.clearAppBadge().catch(() => {});
      }
    }
  }

  if (event.data.type === 'CLEAR_BADGE') {
    if (self.registration && typeof self.registration.clearAppBadge === 'function') {
      self.registration.clearAppBadge().catch(() => {});
    }
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow('/');
    })
  );
});
