import { useState } from "react";
import { Bell, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/api/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

const PUSH_ENABLED_KEY = "crm.notifications.push.enabled";
const PUSH_TOKEN_KEY = "crm.notifications.push.token";
const PUSH_CHANGE_EVENT = "crm:push-preference-changed";

export default function NotificationsPanel() {
  const [enabled, setEnabled] = useState(() => typeof window !== "undefined" && localStorage.getItem(PUSH_ENABLED_KEY) === "1");
  const [saving, setSaving] = useState(false);

  async function togglePush(nextEnabled: boolean) {
    setSaving(true);
    try {
      if (nextEnabled) {
        const { requestPushToken } = await import("@/features/notifications/firebase");
        const token = await requestPushToken();
        if (!token) {
          toast.error("Push notifications are unavailable or permission was denied.");
          return;
        }
        await api.post("/notifications/device-tokens", { token, platform: "web" });
        localStorage.setItem(PUSH_TOKEN_KEY, token);
        localStorage.setItem(PUSH_ENABLED_KEY, "1");
        setEnabled(true);
        window.dispatchEvent(new Event(PUSH_CHANGE_EVENT));
        toast.success("Browser push notifications enabled");
      } else {
        const token = localStorage.getItem(PUSH_TOKEN_KEY);
        if (token) await api.delete("/notifications/device-tokens", { data: { token } });
        localStorage.removeItem(PUSH_TOKEN_KEY);
        localStorage.removeItem(PUSH_ENABLED_KEY);
        setEnabled(false);
        window.dispatchEvent(new Event(PUSH_CHANGE_EVENT));
        toast.success("Browser push notifications disabled");
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : `Could not ${nextEnabled ? "enable" : "disable"} push notifications. Please try again.`;
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Browser push notifications</CardTitle>
        <CardDescription>Receive CRM alerts in this browser. Your browser may ask for permission when you turn this on.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between gap-4 rounded-lg border border-border p-4">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-primary/10 text-primary"><Bell className="h-4 w-4" /></span>
            <div className="space-y-1"><Label htmlFor="browser-push" className="text-sm font-medium">Allow browser alerts</Label><p className="text-xs text-muted-foreground">This setting applies to this device and browser.</p></div>
          </div>
          <div className="flex items-center gap-2">
            {saving && <Loader2 aria-label="Saving" className="h-4 w-4 animate-spin text-muted-foreground" />}
            <Switch id="browser-push" checked={enabled} disabled={saving} onCheckedChange={(value) => void togglePush(value)} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
