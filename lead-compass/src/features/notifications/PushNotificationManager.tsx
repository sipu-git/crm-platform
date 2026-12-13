import { useEffect } from "react";
import { toast } from "sonner";

const PUSH_ENABLED_KEY = "crm.notifications.push.enabled";
const PUSH_CHANGE_EVENT = "crm:push-preference-changed";

export function PushNotificationManager({ authenticated }: { authenticated: boolean }) {
  useEffect(() => {
    if (!authenticated) return;

    let unsubscribe = () => undefined;
    let cancelled = false;
    const syncSubscription = async () => {
      unsubscribe();
      unsubscribe = () => undefined;
      if (localStorage.getItem(PUSH_ENABLED_KEY) !== "1") return;
      try {
        const { subscribeToForegroundMessages } = await import("./firebase");
        const stop = await subscribeToForegroundMessages((payload) => {
          toast(payload.data?.title ?? "New notification", {
            description: payload.data?.body,
          });
        });
        if (cancelled) stop();
        else unsubscribe = stop;
      } catch (error) {
        console.warn("Web push subscription failed", error);
      }
    };
    void syncSubscription();
    window.addEventListener(PUSH_CHANGE_EVENT, syncSubscription);

    return () => {
      cancelled = true;
      window.removeEventListener(PUSH_CHANGE_EVENT, syncSubscription);
      unsubscribe();
    };
  }, [authenticated]);

  return null;
}
