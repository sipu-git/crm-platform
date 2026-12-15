import { initializeApp, getApps } from "firebase/app";
import { getMessaging, getToken, isSupported, onMessage, type MessagePayload } from "firebase/messaging";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
const configRequired: Array<keyof typeof firebaseConfig> = ["apiKey", "projectId", "messagingSenderId", "appId"];
const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

async function getBrowserMessaging() {
  if (typeof window === "undefined" || !("Notification" in window) || !("serviceWorker" in navigator)) {
    throw new Error("This browser does not support web push notifications.");
  }
  if (!(await isSupported())) throw new Error("Firebase Messaging is not supported in this browser context. Use HTTPS or localhost and a supported browser.");
  const missing = configRequired.filter((key) => !firebaseConfig[key]);
  if (missing.length) throw new Error(`Firebase is missing required client settings: ${missing.join(", ")}.`);
  if (!vapidKey) throw new Error("Firebase web push is not configured: VITE_FIREBASE_VAPID_KEY is missing.");
  return getMessaging(app);
}

async function registerMessagingWorker(): Promise<ServiceWorkerRegistration> {
  const workerUrl = new URL(`${import.meta.env.BASE_URL}firebase-messaging-sw.js`, window.location.origin);
  const workerConfig = new URLSearchParams(
    Object.entries(firebaseConfig).filter(([, value]) => Boolean(value)) as [string, string][],
  );
  workerUrl.search = workerConfig.toString();
  return navigator.serviceWorker.register(workerUrl.toString());
}

export async function requestPushToken(): Promise<string> {
  const messaging = await getBrowserMessaging();
  if (Notification.permission === "denied") throw new Error("Browser notification permission is blocked. Allow notifications for this site in browser settings, then try again.");
  const permission = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
  if (permission !== "granted") throw new Error("Browser notification permission was not granted.");

  const registration = await registerMessagingWorker();
  const token = await getToken(messaging, { vapidKey, serviceWorkerRegistration: registration });
  if (!token) throw new Error("Firebase did not issue a registration token. Check the Firebase Web Push certificate and service worker configuration.");
  return token;
}

export async function subscribeToForegroundMessages(handler: (payload: MessagePayload) => void) {
  const messaging = await getBrowserMessaging();
  return onMessage(messaging, handler);
}

export async function showForegroundBrowserNotification(payload: MessagePayload) {
  if (Notification.permission !== "granted") return;
  const title = payload.notification?.title ?? payload.data?.title ?? "New notification";
  const body = payload.notification?.body ?? payload.data?.body;
  const options: NotificationOptions = {
    body,
    data: { url: payload.data?.url ?? "/notifications" },
    icon: `${import.meta.env.BASE_URL}favicon.ico`,
    tag: typeof payload.data?.notificationId === "string" ? payload.data.notificationId : undefined,
  };
  const registration = await navigator.serviceWorker.getRegistration();
  if (registration) await registration.showNotification(title, options);
  else new Notification(title, options);
}
