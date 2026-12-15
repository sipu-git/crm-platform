import { useState } from "react";
import type { EnquiryStatus } from "@/features/enquiries/types/enquiry.types";
import { useEnquiries, useSummarizedEnquiries, useApproveEnquiry, useRejectEnquiry, useDeleteEnquiry } from "@/features/enquiries/hooks/useEnquiries";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { toast } from "sonner";
import { handleApiError } from "@/lib/apiError";
import EnquiriesPage from "@/features/enquiries/components/EnquiriesPage";
import { getClientPage, PAGE_SIZE } from "@/lib/pagination";

export default function EnquiriesRoutePage() {
  const { data: auth } = useAuth();
  const { mutateAsync: approve, isPending: isApprovePending } = useApproveEnquiry();
  const { mutateAsync: reject, isPending: isRejectPending } = useRejectEnquiry();
  const { mutateAsync: deleteEnquiry, isPending: isDeletePending } = useDeleteEnquiry();
  const { data: summaryResponse } = useSummarizedEnquiries();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"ALL" | EnquiryStatus>("ALL");
  const [page, setPage] = useState(1);
  const { data: enquiryResponse, isLoading, isFetching, error } = useEnquiries({
    page,
    limit: PAGE_SIZE,
    search: query.trim() || undefined,
    status: status === "ALL" ? undefined : status,
  });
  const enquiries = enquiryResponse?.data ?? [];
  const pagination = enquiryResponse?.meta ?? getClientPage(enquiries, page, PAGE_SIZE).meta;
  const summary = summaryResponse ?? {
    total: pagination.total,
    pending: enquiries.filter((enquiry) => enquiry.enquiryStatus === "PENDING").length,
    inReview: enquiries.filter((enquiry) => enquiry.enquiryStatus === "IN_REVIEW").length,
    approved: enquiries.filter((enquiry) => enquiry.enquiryStatus === "APPROVED").length,
    rejected: enquiries.filter((enquiry) => enquiry.enquiryStatus === "REJECTED").length,
    thisMonth: { total: 0, approved: 0, inReview: 0 },
    bySource: {},
  };
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const confirmDelete = async () => {
    if (!pendingDeleteId) return;
    try {
      await deleteEnquiry(pendingDeleteId);
      toast.success("Enquiry deleted");
    } catch (err) {
      toast.error(handleApiError(err));
    } finally {
      setPendingDeleteId(null);
    }
  };

  return (
    <EnquiriesPage
      enquiries={enquiries}
      summary={summary}
      isLoading={isLoading}
      isTableLoading={isFetching}
      isPending={isApprovePending || isRejectPending || isDeletePending}
      error={error}
      onApprove={(id) => approve(id, { onSuccess: () => toast.success("Enquiry approved"), onError: (err) => toast.error(handleApiError(err)) })}
      onReject={(id) => reject(id, { onSuccess: () => toast.success("Enquiry rejected"), onError: (err) => toast.error(handleApiError(err)) })}
      onDeleteConfirm={confirmDelete}
      onDeleteRequest={setPendingDeleteId}
      onSearchChange={(value) => { setQuery(value); setPage(1); }}
      onStatusChange={(value) => { setStatus(value); setPage(1); }}
      query={query}
      status={status}
      pendingDeleteId={pendingDeleteId}
      onDeleteDialogOpenChange={(open) => { if (!open) setPendingDeleteId(null); }}
      tenantId={auth?.user?.tenantId ?? ""}
      pagination={pagination}
      onPageChange={setPage}
    />
  );
}
