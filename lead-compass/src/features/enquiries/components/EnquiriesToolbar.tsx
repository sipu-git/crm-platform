import { Plus, Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { EnquiryStatus } from "@/features/enquiries/types/enquiry.types";
import { STATUS_META, STATUS_ORDER } from "@/features/enquiries/utils/enquiries.constants";

interface EnquiriesToolbarProps {
  query: string;
  status: "ALL" | EnquiryStatus;
  visibleCount: number;
  totalCount: number;
  onQueryChange: (value: string) => void;
  onStatusChange: (value: "ALL" | EnquiryStatus) => void;
  onCreate: () => void;
}

export function EnquiriesToolbar({ query, status, visibleCount, totalCount, onQueryChange, onStatusChange, onCreate }: EnquiriesToolbarProps) {
  return (
    <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(event) => onQueryChange(event.target.value)} className="pl-9" placeholder="Search people, company, or request" aria-label="Search enquiries" />
        </div>
        <Select value={status} onValueChange={(value) => onStatusChange(value as "ALL" | EnquiryStatus)}>
          <SelectTrigger className="w-full sm:w-44" aria-label="Filter by status">
            <SlidersHorizontal className="mr-2 h-4 w-4 text-muted-foreground" />
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All statuses</SelectItem>
            {STATUS_ORDER.map((value) => <SelectItem key={value} value={value}>{STATUS_META[value].label}</SelectItem>)}
          </SelectContent>
        </Select>
        {(query || status !== "ALL") && <span className="whitespace-nowrap text-xs text-muted-foreground">Showing {visibleCount} of {totalCount}</span>}
      </div>
      <Button onClick={onCreate} className="shrink-0">
        <Plus className="mr-2 h-4 w-4" /> Add enquiry
      </Button>
    </div>
  );
}
