import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useInvoicesPage } from "@/features/invoices/hooks/useInvoices";
import { useState } from "react";
import { PageHeader, TableSkeleton, EmptyState, ListPagination } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

const STATUS: Record<InvoiceStatus, string> = {
  DRAFT: "bg-muted text-muted-foreground",
  SENT: "bg-primary/10 text-primary",
  PAID: "bg-success/15 text-success",
  PARTIALLY_PAID: "bg-amber-100 text-amber-700",
  OVERDUE: "bg-destructive/15 text-destructive",
  CANCELLED: "bg-muted text-muted-foreground line-through",
};

import { formatCurrency } from "@/lib/currency";
import { useAuthPayload } from "@/features/auth/hooks/useAuthPayload";
import { InvoiceStatus } from "@/features/invoices/types/invoices.type";
import { InvoiceCreateDialog } from "@/features/invoices/components/InvoiceCreateDialog";
import { getClientPage, PAGE_SIZE } from "@/lib/pagination";

const fmt = (n: number, _currency?: string) => formatCurrency(n);

export default function InvoicesPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const { data: invoiceResponse, isLoading: loading, isError } = useInvoicesPage(page);
  const invoices = invoiceResponse?.data ?? [];
  const pageResult = invoiceResponse?.meta
    ? { items: invoices, meta: invoiceResponse.meta }
    : getClientPage(invoices, page, PAGE_SIZE);
  const { tenantSlug = "" } = useParams();
  const [createOpen, setCreateOpen] = useState(false);
  const auth = useAuthPayload()
  const isClient = auth?.user.role === "CLIENT";

  return (
    <div>
      <PageHeader
        title="Invoices"
        description={isClient ? "Review invoices and payment status for your projects." : "Send, track, and get paid."}
        actions={
          !isClient ? <Button onClick={() => setCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> New invoice
          </Button> : undefined
        }
      />

      <div className="space-y-4 p-6">
        {isError && <p role="alert" className="text-sm text-destructive">Could not load invoices. Please try again.</p>}
        {loading && invoices.length === 0 && <TableSkeleton rows={PAGE_SIZE} cols={6} />}
        {!loading && pageResult.items.length === 0 && (
          <EmptyState title="No invoices yet" description="Create your first invoice to get paid faster." />
        )}
        {pageResult.items.length > 0 && (
          <div className="overflow-hidden">
            <div className="overflow-x-auto scroller-hide rounded-lg border bg-card">
              <Table className="w-full text-sm">
                <TableHeader className="bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                  <TableRow>
                    <TableHead className="px-3 py-2 font-medium">Invoice</TableHead>
                    <TableHead className="px-3 py-2 font-medium">Buyer</TableHead>
                    <TableHead className="px-3 py-2 font-medium">Issue date</TableHead>
                    <TableHead className="px-3 py-2 font-medium">Due date</TableHead>
                    <TableHead className="px-3 py-2 font-medium">Total</TableHead>
                    <TableHead className="px-3 py-2 font-medium">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y-[0.5px]">
                  {pageResult.items.map((inv) => (
                    <TableRow key={inv.id} className="hover:bg-muted/40">
                      <TableCell className="px-3 py-2 font-medium">
                        <Link
                          to={`/${tenantSlug}/invoices/${inv.id}`}
                          className="hover:underline"
                        >
                          {inv.invoice_number}
                        </Link>
                      </TableCell>
                      <TableCell className="px-3 py-2 text-muted-foreground">{inv.buyer_name}</TableCell>
                      <TableCell className="px-3 py-2 text-muted-foreground">
                        {new Date(inv.issue_date).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="px-3 py-2 text-muted-foreground">
                        {new Date(inv.due_date).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="px-3 py-2">{fmt(Number(inv.total_amount), inv.currency)}</TableCell>
                      <TableCell className="px-3 py-2">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS[inv.status]}`}
                        >
                          {inv.status.replace("_", " ").toLowerCase()}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
        {!loading && pageResult.items.length > 0 && <ListPagination meta={pageResult.meta} onPageChange={setPage} />}
      </div>
      {!isClient && <InvoiceCreateDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={(invoice) => navigate(`/${tenantSlug}/invoices/${invoice.id}`)}
      />}
    </div>
  );
}
