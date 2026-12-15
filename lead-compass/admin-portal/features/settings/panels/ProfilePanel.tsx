import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Loader2, Save, UserRound } from "lucide-react";
import { toast } from "sonner";
import { useProfile, useProfileMutation } from "@/features/profiles/hooks/useProfile";
import { useLogout } from "@/features/auth/hooks/useAuth";
import { ConfirmLogoutDialog } from "@/components/ConfirmLogoutDialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ProfilePanel() {
  const { data: profile, isLoading, isError } = useProfile();
  const { update } = useProfileMutation();
  const { mutateAsync: logout, isPending: isLoggingOut } = useLogout();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setFullName(profile.user.full_name ?? "");
    setEmail(profile.user.email ?? "");
    setMobile(profile.user.mobile ?? "");
  }, [profile]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await update.mutateAsync({
        full_name: fullName.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
      });
      toast.success("Account details saved");
    } catch {
      toast.error("Could not save your account details");
    }
  }

  async function signOut() {
    try {
      await logout();
    } catch {
      toast.error("The server could not be reached. You were signed out on this device.");
    } finally {
      setLogoutDialogOpen(false);
      navigate("/", { replace: true });
    }
  }

  const name = profile?.user.full_name ?? "";
  const initials =
    name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "?";

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account details</CardTitle>
          <CardDescription>
            Update the personal information attached to your account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading account…
            </div>
          ) : isError || !profile ? (
            <p
              role="alert"
              className="text-sm text-destructive"
            >
              Could not load your account. Refresh and try again.
            </p>
          ) : (
            <form
              className="space-y-5"
              onSubmit={saveProfile}
            >
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarImage
                    src={profile.user.profilePicUrl ?? undefined}
                    alt={name}
                  />
                  <AvatarFallback>
                    <UserRound className="h-5 w-5" />
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{name || "Your account"}</p>
                  <p className="text-xs text-muted-foreground">{profile.user.role}</p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="account-name">Full name</Label>
                  <Input
                    id="account-name"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    required
                    maxLength={120}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="account-email">Email</Label>
                  <Input
                    id="account-email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="account-mobile">Phone</Label>
                  <Input
                    id="account-mobile"
                    type="tel"
                    value={mobile}
                    onChange={(event) => setMobile(event.target.value)}
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <Button
                  type="submit"
                  disabled={update.isPending}
                >
                  {update.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  Save account
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sign out</CardTitle>
          <CardDescription>End your current Clearview CRM session on this device.</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => setLogoutDialogOpen(true)}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <LogOut className="mr-2 h-4 w-4" />
            )}
            Sign out
          </Button>
        </CardContent>
      </Card>
      <ConfirmLogoutDialog
        open={logoutDialogOpen}
        isPending={isLoggingOut}
        onOpenChange={setLogoutDialogOpen}
        onConfirm={signOut}
      />
    </div>
  );
}
