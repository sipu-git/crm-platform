/* global importScripts, firebase, self */
importScripts("https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.13.2/firebase-messaging-compat.js");

firebase.initializeApp(Object.fromEntries(new URL(self.location).searchParams));

const messaging = firebase.messaging();
messaging.onBackgroundMessage((payload = {}) => {
  const data = payload.data || {};
  const notification = payload.notification || {};
  const targetUrl = new URL(data.url || "/notifications", self.location.origin).href;
  return self.registration.showNotification(notification.title || data.title || "Clearview CRM", {
    body: notification.body || data.body || "You have a new notification.",
    icon: data.icon || "/favicon.ico",
    tag: data.notificationId || undefined,
    data: { url: targetUrl },
  });
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = new URL(event.notification.data?.url || "/", self.location.origin).href;
  event.waitUntil((async () => {
    const windows = await clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) {
      if (client.url.startsWith(self.location.origin) && "focus" in client) {
        await client.focus();
        if ("navigate" in client && client.url !== targetUrl) await client.navigate(targetUrl);
        return;
      }
    }
    await clients.openWindow(targetUrl);
  })());
});
