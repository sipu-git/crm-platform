import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, EmptyState, TableSkeleton, ListPagination } from "@/components/ui-kit";
import { useAuditLogs } from "@/features/audit/hooks/useAuditLogs";
import { useState } from "react";
import { getClientPage, PAGE_SIZE } from "@/lib/pagination";

export default function AuditPage() {
  const [page, setPage] = useState(1);
  const { data: logResponse, isLoading, isError } = useAuditLogs(page);
  const logs = logResponse?.data ?? [];
  const pageResult = logResponse?.meta
    ? { items: logs, meta: logResponse.meta }
    : getClientPage(logs, page, PAGE_SIZE);

  return (
    <div>
      <PageHeader
        title="Audit trail"
        description="Security and compliance history. Available to workspace administrators."
      />
      <div className="p-6">
        {isLoading && !logs.length ? (
          <TableSkeleton rows={PAGE_SIZE} cols={4} />
        ) : !pageResult.items.length ? (
          <EmptyState title="No audit records" description="Your audit events will appear here." />
        ) : (
          <div className="overflow-hidden rounded-lg border bg-card">
            <Table className="w-full text-sm">
              <TableHeader className="bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                <TableRow>
                  <TableHead className="px-3 py-2">Action</TableHead>
                  <TableHead className="px-3 py-2">Entity</TableHead>
                  <TableHead className="px-3 py-2">Actor</TableHead>
                  <TableHead className="px-3 py-2">Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y-[0.5px]">
                {pageResult.items.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell className="px-3 py-3 font-medium">{l.action}</TableCell>
                    <TableCell className="px-3 py-3 text-muted-foreground">{l.entityType}</TableCell>
                    <TableCell className="px-3 py-3 text-muted-foreground">
                      {l.user?.full_name || l.user?.email || "System"}
                    </TableCell>
                    <TableCell className="px-3 py-3 text-muted-foreground">
                      {new Date(l.created_at || l.createdAt || 0).toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
        {!isLoading && pageResult.items.length > 0 && <ListPagination meta={pageResult.meta} onPageChange={setPage} />}
      </div>
    </div>
  );
}
