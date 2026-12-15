const CACHE_NAME = 'qvex-v2';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});

// Приём push-уведомления, когда приложение полностью закрыто
self.addEventListener('push', (event) => {
  let payload = {
    title: 'QVEX',
    body: 'Новое сообщение',
    badgeCount: null,
    roomId: null,
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    } catch {
      payload.body = event.data.text() || payload.body;
    }
  }

  event.waitUntil(
    (async () => {
      if (typeof payload.badgeCount === 'number' && 'setAppBadge' in self.navigator) {
        try {
          if (payload.badgeCount > 0) {
            await self.navigator.setAppBadge(payload.badgeCount);
          } else {
            await self.navigator.clearAppBadge();
          }
        } catch {
          // Игнорируем, если устройство/лаунчер не поддерживает значки
        }
      }

      await self.registration.showNotification(payload.title, {
        body: payload.body,
        icon: '/icon.svg',
        badge: '/icon.svg',
        tag: payload.roomId ? `qvex-${payload.roomId}` : 'qvex-msg',
        data: { roomId: payload.roomId },
      });
    })()
  );
});

// Клик по уведомлению открывает или фокусирует приложение
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const roomId = event.notification?.data?.roomId || null;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.postMessage({ type: 'QVEX_OPEN_ROOM', roomId });
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        const url = roomId ? `/?room=${encodeURIComponent(roomId)}` : '/';
        return self.clients.openWindow(url);
      }
    })
  );
});