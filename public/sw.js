self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let data = { title: 'QVEX', body: 'Новое сообщение', roomId: null, badgeCount: 1 };
  try {
    if (event.data) {
      data = { ...data, ...event.data.json() };
    }
  } catch {
    if (event.data) {
      data.body = event.data.text();
    }
  }

  const targetUrl = data.roomId ? `/?roomId=${encodeURIComponent(data.roomId)}` : '/';
  const count = Number(data.badgeCount) || 1;

  event.waitUntil(
    Promise.all([
      self.registration.showNotification(data.title, {
        body: data.body,
        icon: '/icon.svg',
        badge: '/icon.svg',
        tag: data.roomId ? `qvex-${data.roomId}` : 'qvex-msg',
        renotify: true,
        vibrate: [180, 90, 180],
        data: { url: targetUrl },
      }),
      self.registration.setAppBadge
        ? self.registration.setAppBadge(count).catch(() => {})
        : Promise.resolve(),
    ])
  );
});

self.addEventListener('message', (event) => {
  if (!event.data) return;
  if (event.data.type === 'SET_BADGE' && self.registration?.setAppBadge) {
    const count = Number(event.data.count) || 0;
    if (count > 0) self.registration.setAppBadge(count).catch(() => {});
    else if (self.registration.clearAppBadge) self.registration.clearAppBadge().catch(() => {});
  }
  if (event.data.type === 'CLEAR_BADGE' && self.registration?.clearAppBadge) {
    self.registration.clearAppBadge().catch(() => {});
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          client.navigate(targetUrl).catch(() => {});
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});
