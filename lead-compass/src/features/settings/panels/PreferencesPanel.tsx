import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setTheme, type ThemeMode } from "@/features/ui/slice";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Laptop, Moon, Sun } from "lucide-react";

const themeOptions: { value: ThemeMode; label: string; description: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", description: "Use a bright appearance.", icon: Sun },
  { value: "dark", label: "Dark", description: "Use a darker appearance.", icon: Moon },
  { value: "system", label: "System", description: "Follow your device appearance.", icon: Laptop },
];

export default function PreferencesPanel() {
  const dispatch = useAppDispatch();
  const theme = useAppSelector((state) => state.ui.theme);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Theme</CardTitle>
        <CardDescription>Your choice is saved on this device and applied across the app.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-3" role="group" aria-label="Theme">
          {themeOptions.map(({ value, label, description, icon: Icon }) => (
            <Button
              key={value}
              type="button"
              variant="outline"
              aria-pressed={theme === value}
              onClick={() => dispatch(setTheme(value))}
              className={`h-auto justify-start gap-3 whitespace-normal p-4 text-left ${theme === value ? "border-primary bg-primary/5" : ""}`}
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-primary/10 text-primary"><Icon className="h-4 w-4" /></span>
              <span className="space-y-1"><span className="block text-sm font-medium">{label}</span><span className="block text-xs font-normal text-muted-foreground">{description}</span></span>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
