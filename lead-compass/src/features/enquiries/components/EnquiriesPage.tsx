import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Inbox, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader, ListPagination } from "@/components/ui-kit";
import type { EnquiriesPageProps } from "@/features/enquiries/utils/enquiries.constants";
import { EnquiriesToolbar } from "@/features/enquiries/components/EnquiriesToolbar";
import { EnquiryFormDialog } from "@/features/enquiries/components/EnquiryFormDialog";
import EnquiriesCharts from "@/features/enquiries/components/EnquiriesCharts";
import EnquiriesPageSkeleton from "@/features/enquiries/components/EnquiriesPageSkeleton";

const EnquiriesTable = lazy(() => import("./EnquiriesTable"));
const DeleteEnquiryDialog = lazy(() => import("./EnquiriesDeleteDialog"));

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

  const total = data.summary.total;

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Enquiries"
        description="Capture incoming requests, review the details, and keep every prospect moving."
      />

      <div className="space-y-5 px-4 md:px-6">
        <EnquiriesCharts summary={data.summary} />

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
          {data.isTableLoading || visible.length ? (
            <Suspense fallback={<div className="h-56 animate-pulse bg-muted/30" />}>
              <EnquiriesTable
                enquiries={visible}
                isLoading={data.isTableLoading}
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
