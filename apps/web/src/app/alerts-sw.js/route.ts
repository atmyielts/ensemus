// The service worker for phone alerts (ADR-044). It shows what arrives, which is one fixed sentence and a
// path in this site, and opens only this site's own pages. It caches nothing and fetches nothing.
const SCRIPT = `'use strict';
self.addEventListener('push', (event) => {
  let message = {};
  try { message = event.data ? event.data.json() : {}; } catch (error) { message = {}; }
  const body = typeof message.body === 'string' ? message.body.slice(0, 200) : 'There is something new for you in Ensemus.';
  const path = typeof message.path === 'string' && /^\\/o\\/[0-9a-fA-F-]{36}\\/inbox$/.test(message.path) ? message.path : '/';
  event.waitUntil(self.registration.showNotification('Ensemus', { body, data: { path }, icon: '/icon.png', badge: '/icon.png' }));
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const path = event.notification.data && typeof event.notification.data.path === 'string' ? event.notification.data.path : '/';
  const url = new URL(path, self.location.origin);
  if (url.origin !== self.location.origin) return;
  event.waitUntil(self.clients.openWindow(url.href));
});
`;

export const dynamic = 'force-static';

export function GET() {
  return new Response(SCRIPT, {
    headers: {
      'content-type': 'text/javascript; charset=utf-8',
      'cache-control': 'no-cache',
      'x-content-type-options': 'nosniff',
    },
  });
}
