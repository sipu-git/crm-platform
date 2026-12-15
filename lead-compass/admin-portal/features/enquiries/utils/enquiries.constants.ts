import type { Enquiry, EnquiryStatus, EnquirySummary } from "@/features/enquiries/types/enquiry.types";
import type { PaginationMeta } from "@/lib/pagination";

export interface EnquiriesPageProps {
  enquiries: Enquiry[];
  summary: EnquirySummary;
  isLoading: boolean;
  isTableLoading: boolean;
  isPending: boolean;
  error?: Error | null;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onDeleteConfirm: () => void;
  onDeleteRequest: (id: string) => void;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: "ALL" | EnquiryStatus) => void;
  query: string;
  status: "ALL" | EnquiryStatus;
  pendingDeleteId: string | null;
  onDeleteDialogOpenChange: (open: boolean) => void;
  tenantId: string;
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
}

export const STATUS_META: Record<EnquiryStatus,
  { label: string; badge: string; chart: string; icon: string }
> = {
  PENDING: {
    label: "Pending",
    badge: "bg-amber-500/15 text-amber-600 border-amber-500/30",
    chart: "#f59e0b",
    icon: "Clock",
  },
  IN_REVIEW: {
    label: "In Review",
    badge: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30",
    chart: "#35a878",
    icon: "Target",
  },
  APPROVED: {
    label: "Approved",
    badge: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30",
    chart: "#10b981",
    icon: "CheckCircle2",
  },
  REJECTED: {
    label: "Rejected",
    badge: "bg-rose-500/15 text-rose-600 border-rose-500/30",
    chart: "#f43f5e",
    icon: "AlertTriangle",
  },
};

export const STATUS_ORDER: EnquiryStatus[] = ["PENDING", "IN_REVIEW", "APPROVED", "REJECTED"];
