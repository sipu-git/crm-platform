import { memo } from "react";
import { Link } from "react-router-dom";
import { formatFullName } from "@/hooks/use-format";
import type { Deal } from "@/features/deals/deal.types";
import { formatDealAmount, formatDealDate } from "@/features/deals/components/deal-formatters";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface DealsTableViewProps {
  deals: Deal[];
  tenantSlug: string;
}

function DealsTableView({ deals, tenantSlug }: DealsTableViewProps) {
  return (
    <div className="overflow-hidden rounded-md border bg-card">
      <Table className="w-full text-sm">
          <TableHeader className="bg-muted/40 text-left text-xs uppercase text-muted-foreground">
            <TableRow>
              <TableHead className="px-3 py-2 font-medium">Deal</TableHead>
              <TableHead className="px-3 py-2 font-medium">Company</TableHead>
              <TableHead className="px-3 py-2 font-medium">Contact</TableHead>
              <TableHead className="px-3 py-2 font-medium">Stage</TableHead>
              <TableHead className="px-3 py-2 font-medium">Amount</TableHead>
              <TableHead className="px-3 py-2 font-medium">Close date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y-[0.5px]">
            {deals.map((deal) => (
              <TableRow key={deal.id} className="hover:bg-muted/40">
                <TableCell className="px-3 py-2.5 font-medium">
                  <Link to={`/${tenantSlug}/deals/${deal.id}`} className="hover:underline">
                    {deal.title}
                  </Link>
                </TableCell>
                <TableCell className="px-3 py-2.5 text-muted-foreground">
                  {deal.leads?.company_name ?? "—"}
                </TableCell>
                <TableCell className="px-3 py-2.5 text-muted-foreground">
                  {formatFullName(deal.contact?.first_name, deal.contact?.last_name) || "—"}
                </TableCell>
                <TableCell className="px-3 py-2.5">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium"
                    style={{
                      backgroundColor: deal.pipeline?.is_won
                        ? "#22c55e1a"
                        : deal.pipeline?.is_lost
                          ? "#ef44441a"
                          : "#3b82f61a",
                      color: deal.pipeline?.is_won
                        ? "#22c55e"
                        : deal.pipeline?.is_lost
                          ? "#ef4444"
                          : "#3b82f6",
                    }}
                  >
                    {deal.pipeline?.name ?? "—"}
                  </span>
                </TableCell>
                <TableCell className="px-3 py-2.5">{formatDealAmount(deal.amount)}</TableCell>
                <TableCell className="px-3 py-2.5 text-muted-foreground">
                  {formatDealDate(deal.expected_close_date)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
      </Table>
    </div>
  );
}

export default memo(DealsTableView);
