import { useEffect } from "react";
import { toast } from "sonner";
import { useAppDispatch } from "@/store/hooks";
import { fetchUnreadNotifications } from "./slice";

const PUSH_ENABLED_KEY = "crm.notifications.push.enabled";
const PUSH_CHANGE_EVENT = "crm:push-preference-changed";

export function PushNotificationManager({ authenticated }: { authenticated: boolean }) {
  const dispatch = useAppDispatch();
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
          const title = payload.notification?.title ?? payload.data?.title ?? "New notification";
          const body = payload.notification?.body ?? payload.data?.body;
          void dispatch(fetchUnreadNotifications());
          toast(title, {
            description: body,
          });
          void import("./firebase").then(({ showForegroundBrowserNotification }) =>
            showForegroundBrowserNotification(payload),
          ).catch((error) => console.warn("Could not display desktop notification", error));
        });
        if (cancelled) stop();
        else unsubscribe = stop;
      } catch (error) {
        console.error("Web push foreground listener failed", error);
      }
    };
    void syncSubscription();
    window.addEventListener(PUSH_CHANGE_EVENT, syncSubscription);

    return () => {
      cancelled = true;
      window.removeEventListener(PUSH_CHANGE_EVENT, syncSubscription);
      unsubscribe();
    };
  }, [authenticated, dispatch]);

  return null;
}
