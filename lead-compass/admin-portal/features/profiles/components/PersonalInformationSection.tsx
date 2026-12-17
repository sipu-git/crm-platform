import type { FormEvent } from "react";
import { KeyRound, Loader2, Mail, Pencil, Phone, User } from "lucide-react";
import type { Profile } from "../types";
import { DetailItem, TextInput } from "./ProfileFields";

interface PersonalInformationSectionProps {
  profile: Profile;
  editing: boolean;
  isPending: boolean;
  onEditingChange: (editing: boolean) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onResetPassword: () => void;
}

export function PersonalInformationSection({
  profile,
  editing,
  isPending,
  onEditingChange,
  onSubmit,
  onResetPassword,
}: PersonalInformationSectionProps) {
  return (
    <section className="w-full min-w-0 flex-1 rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#7054e8]/10">
            <User className="h-4 w-4 text-[#7054e8]" />
          </span>
          <div>
            <h2 className="font-semibold">Personal information</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Your account name and contact details
            </p>
          </div>
        </div>
        {!editing && (
          <div className="flex shrink-0 items-center gap-2 sm:ml-auto">
            <button
              type="button"
              onClick={onResetPassword}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#7054e8] px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-[#6244d6]"
            >
              <KeyRound className="h-3.5 w-3.5" />
              Reset password
            </button>
            <button
              type="button"
              onClick={() => onEditingChange(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </button>
          </div>
        )}
      </div>
      {editing ? (
        <form onSubmit={onSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
          <TextInput
            id="full-name"
            name="full_name"
            label="Full name"
            required
            autoComplete="name"
            defaultValue={profile.user.full_name}
          />
          <TextInput
            id="email"
            name="email"
            label="Email address"
            type="email"
            required
            autoComplete="email"
            defaultValue={profile.user.email}
          />
          <TextInput
            id="mobile"
            name="mobile"
            label="Mobile Number"
            type="text"
            required
            autoComplete="tel"
            defaultValue={profile.user.mobile}
          />
          <div className="flex flex-wrap items-center gap-2 pt-1 sm:col-span-2">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-[image:var(--gradient-amber)] px-4 py-2.5 text-sm font-semibold text-amber-foreground transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}Save changes
            </button>
            <button
              type="button"
              onClick={() => onEditingChange(false)}
              className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <dl className="mt-6 grid gap-5 sm:grid-cols-2">
          <DetailItem label="Full name">{profile.user.full_name}</DetailItem>
          <DetailItem label="Email address">
            <span className="flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-muted-foreground" />
              {profile.user.email}
            </span>
          </DetailItem>
          <DetailItem label="Mobile Number">
            <span className="flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-muted-foreground" />
              {profile.user.mobile}
            </span>
          </DetailItem>
        </dl>
      )}
    </section>
  );
}
