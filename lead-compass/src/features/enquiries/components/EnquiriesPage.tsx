import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Check, Clock3, Inbox, Plus, UsersRound } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader, ListPagination } from "@/components/ui-kit";
import type { EnquiriesPageProps } from "@/features/enquiries/utils/enquiries.constants";
import { STATUS_META, STATUS_ORDER } from "@/features/enquiries/utils/enquiries.constants";
import { EnquiriesToolbar } from "@/features/enquiries/components/EnquiriesToolbar";
import { EnquiryFormDialog } from "@/features/enquiries/components/EnquiryFormDialog";
import EnquiriesPageSkeleton from "@/features/enquiries/components/EnquiriesPageSkeleton";

const EnquiriesTable = lazy(() => import("./EnquiriesTable"));
const DeleteEnquiryDialog = lazy(() => import("./EnquiriesDeleteDialog"));

const statIcons = [Inbox, Clock3, UsersRound, Check];

export default function EnquiriesPage(data: EnquiriesPageProps) {
  const [createOpen, setCreateOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  useEffect(() => {
    if (searchParams.get("create") !== "1") return;
    setCreateOpen(true);
    setSearchParams((previous) => {
      previous.delete("create");
      return previous;
    }, { replace: true });
  }, [searchParams, setSearchParams]);

  const visible = useMemo(() => {
    const query = data.query.trim().toLowerCase();
    return data.enquiries.filter((row) => {
      const matchesStatus = data.status === "ALL" || row.enquiryStatus === data.status;
      const matchesSearch = !query || [row.first_name, row.last_name, row.email, row.company_name, row.project_name, row.source]
        .filter(Boolean).join(" ").toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [data.enquiries, data.query, data.status]);

  if (data.error) {
    return <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">Unable to load enquiries. {data.error.message}</div>;
  }
  if (data.isLoading) return <EnquiriesPageSkeleton />;

  const counts = STATUS_ORDER.map((status) => data.enquiries.filter((row) => row.enquiryStatus === status).length);
  const total = data.pagination.total;
  const statValues = [total, counts[0] + counts[1], counts[2], counts[3]];
  const statLabels = ["All enquiries", "Needs review", "Approved", "Closed"];
  const statHints = ["In this workspace", "Pending or in review", "Ready for follow-up", "Rejected requests"];

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Enquiries"
        description="Capture incoming requests, review the details, and keep every prospect moving."
      />

      <div className="space-y-5 px-4 md:px-6">
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Enquiry summary">
          {statValues.map((value, index) => {
            const Icon = statIcons[index];
            return (
              <Card key={statLabels[index]} className="border-border shadow-none">
                <CardContent className="flex items-start justify-between gap-3 p-4">
                  <div>
                    <p className="text-sm text-muted-foreground">{statLabels[index]}</p>
                    <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{statHints[index]}</p>
                  </div>
                  <span className="grid h-9 w-9 place-items-center rounded-md border bg-muted/40 text-muted-foreground">
                    <Icon className="h-4 w-4" />
                  </span>
                </CardContent>
              </Card>
            );
          })}
        </section>

        <section className="overflow-hidden rounded-lg border bg-card">
          <EnquiriesToolbar
            query={data.query}
            status={data.status}
            visibleCount={visible.length}
            totalCount={total}
            onQueryChange={data.onSearchChange}
            onStatusChange={data.onStatusChange}
            onCreate={() => setCreateOpen(true)}
          />
          {visible.length ? (
            <Suspense fallback={<div className="h-56 animate-pulse bg-muted/30" />}>
              <EnquiriesTable
                enquiries={visible}
                isLoading={data.isLoading}
                isPending={data.isPending}
                onApprove={data.onApprove}
                onReject={data.onReject}
                onDeleteRequest={data.onDeleteRequest}
              />
            </Suspense>
          ) : (
            <div className="flex flex-col items-center px-6 py-14 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-lg border bg-muted/40 text-muted-foreground"><Inbox className="h-5 w-5" /></span>
              <h2 className="mt-4 text-base font-semibold">{total ? "No matching enquiries" : "Your enquiry inbox is clear"}</h2>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">{total ? "Try another search or status filter." : "Add the first request to keep customer needs and follow-up in one place."}</p>
              {!total && <Button className="mt-4" onClick={() => setCreateOpen(true)}><Plus className="mr-2 h-4 w-4" /> Add enquiry</Button>}
            </div>
          )}
        </section>
        {visible.length > 0 && <ListPagination meta={data.pagination} onPageChange={data.onPageChange} />}
      </div>

      <EnquiryFormDialog open={createOpen} onOpenChange={setCreateOpen} tenantId={data.tenantId} />
      {data.pendingDeleteId && (
        <Suspense fallback={null}>
          <DeleteEnquiryDialog open onOpenChange={data.onDeleteDialogOpenChange} onConfirm={data.onDeleteConfirm} />
        </Suspense>
      )}
    </div>
  );
}
