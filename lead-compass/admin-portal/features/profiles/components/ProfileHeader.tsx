import { Building2, Camera, Loader2, Mail } from "lucide-react";
import type { Profile } from "../types";

interface ProfileHeaderProps {
  profile: Profile;
  isUploadPending: boolean;
  onUpload: (file: File) => void;
}

export function ProfileHeader({ profile, isUploadPending, onUpload }: ProfileHeaderProps) {
  const initials =
    profile.user.full_name
      ?.split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((name) => name[0])
      .join("")
      .toUpperCase() || "U";

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card lg:sticky lg:top-6">
      <div className="h-2 bg-[image:var(--gradient-amber)]" />
      <div className="flex flex-col items-center p-6 text-center sm:p-8">
        <div className="relative">
          <div className="grid h-28 w-28 place-items-center overflow-hidden rounded-full border-4 border-background bg-[image:var(--gradient-amber)] text-2xl font-bold text-amber-foreground shadow-md">
            {profile.user.profilePicUrl ? (
              <img
                src={profile.user.profilePicUrl}
                alt={profile.user.full_name}
                className="h-full w-full object-cover"
              />
            ) : (
              initials
            )}
          </div>
          <label
            aria-label="Upload profile picture"
            title="Upload profile picture"
            className="absolute bottom-1 right-1 grid h-9 w-9 cursor-pointer place-items-center rounded-full border-2 border-card bg-[#7054e8] text-white shadow-sm transition-transform hover:scale-110"
          >
            {isUploadPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Camera className="h-4 w-4" />
            )}
            <input
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) onUpload(file);
                event.target.value = "";
              }}
            />
          </label>
        </div>
        <div className="mt-5 min-w-0 max-w-full">
          <h2 className="break-words text-xl font-bold sm:text-2xl">{profile.user.full_name}</h2>
          <p className="mt-2 flex items-center justify-center gap-1.5 break-all text-sm text-muted-foreground">
            <Mail className="h-4 w-4 shrink-0" />
            {profile.user.email}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex rounded-full border border-border bg-secondary px-2.5 py-1 text-xs font-semibold">
              {profile.user.role}
            </span>
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground">
              <Building2 className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{profile.tenant.name || "Workspace"}</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
