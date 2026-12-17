import type { FormEvent } from "react";
import { Building2, Camera, ExternalLink, Loader2, MapPin, Pencil } from "lucide-react";
import type { Profile } from "../types";
import { DetailItem, TextInput, getSafeWebsiteUrl } from "./ProfileFields";

interface CompanyDetailsSectionProps {
  profile: Profile;
  canEdit: boolean;
  editing: boolean;
  isPending: boolean;
  isLogoUploadPending: boolean;
  onEditingChange: (editing: boolean) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onUploadLogo: (file: File) => void;
}

export function CompanyDetailsSection({
  profile,
  canEdit,
  editing,
  isPending,
  isLogoUploadPending,
  onEditingChange,
  onSubmit,
  onUploadLogo,
}: CompanyDetailsSectionProps) {
  const websiteUrl = getSafeWebsiteUrl(profile.tenant.website);
  const address = [
    profile.tenant.address,
    profile.tenant.city,
    profile.tenant.state,
    profile.tenant.pincode,
    profile.tenant.country,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <section className="w-full min-w-0 flex-1 rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#7054e8]/10">
            <Building2 className="h-4 w-4 text-[#7054e8]" />
          </span>
          <div>
            <h2 className="font-semibold">Company details</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {canEdit
                ? "Used on invoices and shared with your workspace"
                : "Managed by your workspace owner or admin"}
            </p>
          </div>
        </div>
        {canEdit && (
          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary">
              {isLogoUploadPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Camera className="h-3.5 w-3.5" />
              )}
              Upload Logo
              <input
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) onUploadLogo(file);
                  event.target.value = "";
                }}
              />
            </label>
            {!editing && (
              <button
                type="button"
                onClick={() => onEditingChange(true)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
            )}
          </div>
        )}
      </div>
      {editing ? (
        <form onSubmit={onSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <TextInput
              id="company-name"
              name="name"
              label="Company name"
              required
              autoComplete="organization"
              defaultValue={profile.tenant.name}
            />
          </div>
          <TextInput
            id="gst-number"
            name="gst_number"
            label="GST number"
            placeholder="22AAAAA0000A1Z5"
            maxLength={15}
            defaultValue={profile.tenant.gst_number ?? ""}
            onChange={(event) => {
              event.target.value = event.target.value.toUpperCase();
            }}
          />
          <TextInput
            id="pan-number"
            name="pan_number"
            label="PAN number"
            placeholder="ABCDE1234F"
            maxLength={10}
            defaultValue={profile.tenant.pan_number ?? ""}
            onChange={(event) => {
              event.target.value = event.target.value.toUpperCase();
            }}
          />
          <div className="sm:col-span-2">
            <TextInput
              id="address"
              name="address"
              label="Address"
              autoComplete="street-address"
              defaultValue={profile.tenant.address ?? ""}
            />
          </div>
          <TextInput
            id="city"
            name="city"
            label="City"
            autoComplete="address-level2"
            defaultValue={profile.tenant.city ?? ""}
          />
          <TextInput
            id="state"
            name="state"
            label="State"
            autoComplete="address-level1"
            defaultValue={profile.tenant.state ?? ""}
          />
          <TextInput
            id="country"
            name="country"
            label="Country"
            autoComplete="country-name"
            defaultValue={profile.tenant.country ?? ""}
          />
          <TextInput
            id="pincode"
            name="pincode"
            label="Pincode"
            autoComplete="postal-code"
            defaultValue={profile.tenant.pincode ?? ""}
          />
          <TextInput
            id="website"
            name="website"
            label="Website"
            type="url"
            placeholder="https://example.com"
            defaultValue={profile.tenant.website ?? ""}
          />
          <TextInput
            id="industry"
            name="industry"
            label="Industry"
            placeholder="e.g. Manufacturing"
            defaultValue={profile.tenant.industry ?? ""}
          />
          <div className="sm:col-span-2">
            <TextInput
              id="company-size"
              name="company_size"
              label="Company size"
              placeholder="e.g. 6–25 employees"
              defaultValue={profile.tenant.company_size ?? ""}
            />
          </div>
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
          {profile.tenant.logoUrl && (
            <DetailItem label="Company logo" className="sm:col-span-2">
              <div className="mt-1 h-16 w-16 overflow-hidden rounded-xl border border-border bg-secondary/30 p-1">
                <img
                  src={profile.tenant.logoUrl}
                  alt="Company logo"
                  className="h-full w-full object-contain"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </DetailItem>
          )}
          <DetailItem label="Company name">{profile.tenant.name || "—"}</DetailItem>
          <DetailItem label="Industry">{profile.tenant.industry || "—"}</DetailItem>
          <DetailItem label="GST number">{profile.tenant.gst_number || "—"}</DetailItem>
          <DetailItem label="PAN number">{profile.tenant.pan_number || "—"}</DetailItem>
          <DetailItem label="Address" className="sm:col-span-2">
            {address ? (
              <span className="flex items-start gap-1.5">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span>{address}</span>
              </span>
            ) : (
              "—"
            )}
          </DetailItem>
          <DetailItem label="Website">
            {websiteUrl ? (
              <a
                href={websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex max-w-full items-center gap-1.5 break-all text-foreground underline underline-offset-4 hover:text-muted-foreground"
              >
                {profile.tenant.website}
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
            ) : (
              "—"
            )}
          </DetailItem>
          <DetailItem label="Company size">{profile.tenant.company_size || "—"}</DetailItem>
        </dl>
      )}
    </section>
  );
}
