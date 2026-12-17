interface ProfileSectionSkeletonProps {
  kind: "company" | "danger";
}

export function ProfileSectionSkeleton({ kind }: ProfileSectionSkeletonProps) {
  if (kind === "danger") {
    return (
      <div
        role="status"
        aria-label="Loading account actions"
        className="min-h-36 animate-pulse rounded-2xl border border-border bg-card p-6"
      >
        <div className="h-5 w-32 rounded bg-muted" />
        <div className="mt-3 h-4 w-64 max-w-full rounded bg-muted" />
        <div className="mt-5 h-10 w-36 rounded-xl bg-muted" />
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-label="Loading company details"
      className="min-h-[24rem] animate-pulse rounded-2xl border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-muted" />
        <div className="space-y-2">
          <div className="h-4 w-36 rounded bg-muted" />
          <div className="h-3 w-56 max-w-full rounded bg-muted" />
        </div>
      </div>
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {Array.from({ length: 6 }, (_, index) => (
          <div className="space-y-2" key={index}>
            <div className="h-3 w-20 rounded bg-muted" />
            <div className="h-4 w-full rounded bg-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}
