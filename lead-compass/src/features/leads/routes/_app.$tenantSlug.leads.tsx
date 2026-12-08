import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
// features/leads/leads.page.tsx
import { useEffect, useMemo, useState } from "react";
import { PageHeader, EmptyState, ListPagination } from "@/components/ui-kit";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LEAD_STATUSES, LEAD_STATUS_COLORS } from "@/features/leads/types/lead.types";
import { useNavigate, useParams } from "react-router-dom";
import { useLeads, useSearchLeads } from "@/features/leads/hooks/useLeads";
import { useAuthPayload } from "@/features/auth/hooks/useAuthPayload";
import SearchLead from "@/features/leads/components/SearchLead";
import { getClientPage, PAGE_SIZE } from "@/lib/pagination";

function LeadsTableSkeleton() {
  const columns = ["Name", "Company", "Designation", "Source", "Status", "Email", "Phone", "Project", "Project type", "Assignee"];

  return (
    <div className="overflow-hidden rounded-md border bg-card" role="status" aria-label="Loading leads">
      <div className="overflow-x-auto">
        <Table className="w-full text-sm">
          <TableHeader className="bg-muted/40">
            <TableRow>
              {columns.map((column) => <TableHead key={column} className="px-3 py-2">{column}</TableHead>)}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: PAGE_SIZE }, (_, row) => (
              <TableRow key={row}>
                {columns.map((column, col) => (
                  <TableCell key={column} className="px-3 py-3">
                    <Skeleton className={`h-4 ${col === 0 ? "w-28" : col === 1 || col === 5 ? "w-32" : "w-20"}`} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <span className="sr-only">Loading leads list</span>
    </div>
  );
}

function useDebouncedValue(value: string, delayMs: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

export default function LeadsPage() {
  const { tenantSlug = "" } = useParams();
  const [q, setQ] = useState("");
  const debouncedQuery = useDebouncedValue(q.trim(), 300);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const navigate = useNavigate();
  const auth = useAuthPayload()
  const isSalesRep = auth?.user.role === "SALES_REP";

  const isSearching = debouncedQuery.length > 0;

  const requestFilters = { page, limit: PAGE_SIZE, ...(statusFilter !== "all" ? { status: statusFilter } : {}) };
  const { data: allLeadResponse, isLoading: loadingAll } = useLeads(requestFilters);
  const { data: searchResponse, isFetching: searching } = useSearchLeads(debouncedQuery, requestFilters);

  const sourceResponse = isSearching ? searchResponse : allLeadResponse;
  const sourceLeads = sourceResponse?.data ?? [];
  const loading = isSearching ? searching : loadingAll;

  const filteredRecords = useMemo(() => {
    if (statusFilter === "all") return sourceLeads;
    return sourceLeads.filter((l) => l.status === statusFilter);
  }, [sourceLeads, statusFilter]);
  const pageResult = sourceResponse?.meta
    ? { items: filteredRecords, meta: sourceResponse.meta }
    : getClientPage(filteredRecords, page, PAGE_SIZE);
  const filtered = pageResult.items;

  return (
    <div>
      <PageHeader
        title={isSalesRep ? "My assigned leads" : "Leads"}
        description={isSalesRep ? "Prospects currently assigned to you." : "Prospects and inbound contacts across your workspace."}
      />

      <div className="space-y-4 p-6">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-55 flex-1 bg-background">
            <SearchLead value={q} onValueChange={(value) => { setQ(value); setPage(1); }} />
          </div>
          <Select value={statusFilter} onValueChange={(value) => { setStatusFilter(value); setPage(1); }}>
            <SelectTrigger className="h-9 w-40 bg-card">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {LEAD_STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s.charAt(0) + s.slice(1).toLowerCase()}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {loading && filtered.length === 0 && <LeadsTableSkeleton />}

        {!loading && filtered.length === 0 && (
          <EmptyState
            title={isSearching ? `No leads match "${debouncedQuery}"` : "No leads found"}
            description={isSearching
              ? "Try a different search term, or clear the search to see all leads."
              : "Try clearing filters to see all leads."}
          />
        )}

        {filtered.length > 0 && (
          <div className="overflow-hidden rounded-md border-[0.5] bg-card">
            <div className="overflow-x-auto scroller-hide rounded-lg border bg-card">
              <Table className="w-full text-sm">
                <TableHeader className="bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                  <TableRow>
                    <TableHead className="px-3 py-2 font-medium">Name</TableHead>
                    <TableHead className="px-3 py-2 font-medium">Company</TableHead>
                    <TableHead className="px-3 py-2 font-medium">Designation</TableHead>
                    <TableHead className="px-3 py-2 font-medium">Source</TableHead>
                    <TableHead className="px-3 py-2 font-medium">Status</TableHead>
                    <TableHead className="px-3 py-2 font-medium">Email</TableHead>
                    <TableHead className="px-3 py-2 font-medium">Phone</TableHead>
                    <TableHead className="px-3 py-2 font-medium">Project</TableHead>
                    <TableHead className="px-3 py-2 font-medium">Project type</TableHead>
                    <TableHead className="px-3 py-2 font-medium">Assignee</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y-[0.5px]">
                  {filtered.map((l) => (
                    <TableRow
                      key={l.id}
                      className="cursor-pointer hover:bg-muted/40"
                      onClick={() => navigate(`/${tenantSlug}/lead/${l.id}`)}
                    >
                      <TableCell className="px-3 py-2 font-medium">
                        {[l.contact?.first_name, l.contact?.last_name].filter(Boolean).join(" ") || "—"}
                      </TableCell>
                      <TableCell className="px-3 py-2 text-muted-foreground">{l.company_name}</TableCell>
                      <TableCell className="px-3 py-2 text-muted-foreground">{l.contact?.designation || "—"}</TableCell>
                      <TableCell className="px-3 py-2 capitalize text-muted-foreground">
                        {l.source.toLowerCase()}
                      </TableCell>
                      <TableCell className="px-3 py-2">
                        <span
                          className="inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize"
                          style={{
                            backgroundColor: `${LEAD_STATUS_COLORS[l.status]}22`,
                            color: LEAD_STATUS_COLORS[l.status],
                          }}
                        >
                          {l.status.toLowerCase()}
                        </span>
                      </TableCell>
                      <TableCell className="px-3 py-2 text-muted-foreground">{l.contact?.email || "—"}</TableCell>
                      <TableCell className="px-3 py-2 text-muted-foreground">{l.contact?.phone || "—"}</TableCell>
                      <TableCell className="px-3 py-2 text-muted-foreground">{l.project_name || "—"}</TableCell>
                      <TableCell className="px-3 py-2 capitalize text-muted-foreground">{l.project_type?.replaceAll("_", " ") || "—"}</TableCell>
                      <TableCell className="px-3 py-2 text-muted-foreground">{l.assignee?.full_name || "Unassigned"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
        {!loading && filtered.length > 0 && <ListPagination meta={pageResult.meta} onPageChange={setPage} />}
      </div>
    </div>
  );
}
