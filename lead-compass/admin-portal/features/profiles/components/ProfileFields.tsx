import type { InputHTMLAttributes, ReactNode } from "react";

const inputClass =
  "w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-ring focus:ring-2 focus:ring-ring/25 disabled:cursor-not-allowed disabled:bg-secondary/50 disabled:text-muted-foreground";

export const labelClass = "text-xs font-medium text-muted-foreground";

type TextInputProps = {
  label: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "className">;

export function TextInput({ label, id, ...props }: TextInputProps) {
  return (
    <label htmlFor={id} className="grid gap-1.5">
      <span className={labelClass}>{label}</span>
      <input id={id} className={inputClass} {...props} />
    </label>
  );
}

export function DetailItem({
  label,
  children,
  className = "",
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <dt className={labelClass}>{label}</dt>
      <dd className="mt-1 text-sm font-medium">{children}</dd>
    </div>
  );
}

export function getSafeWebsiteUrl(value?: string | null) {
  if (!value) return null;

  try {
    const normalized = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    const url = new URL(normalized);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}
