import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, EmptyState, TableSkeleton } from "@/components/ui-kit";
import { useAuditLogs } from "@/features/audit/hooks/useAuditLogs";

export default function AuditPage() {
  const { data: logs = [], isLoading, isError, error, refetch } = useAuditLogs();

  return (
    <div>
      <PageHeader
        title="Audit trail"
        description="Security and compliance history. Available to workspace administrators."
      />
      <div className="p-6">
        {isLoading && !logs.length ? (
          <TableSkeleton />
        ) : !logs.length ? (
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
                {logs.map((l) => (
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
      </div>
    </div>
  );
}
