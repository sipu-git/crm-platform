import { ShieldAlert } from "lucide-react";

interface DangerZoneProps {
  onDeleteAccount: () => void;
}

export function DangerZone({ onDeleteAccount }: DangerZoneProps) {
  return (
    <section className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-destructive/10">
          <ShieldAlert className="h-4 w-4 text-destructive" />
        </span>
        <div>
          <h2 className="font-semibold text-destructive">Danger zone</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Deleting your account is permanent and cannot be undone.
          </p>
          <button
            type="button"
            onClick={onDeleteAccount}
            className="mt-4 rounded-xl border border-destructive/40 px-4 py-2.5 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Delete account
          </button>
        </div>
      </div>
    </section>
  );
}
