import { useState } from "react";
import type { EnquiryStatus } from "@/features/enquiries/types/enquiry.types";
import { useEnquiries, useApproveEnquiry, useRejectEnquiry, useDeleteEnquiry } from "@/features/enquiries/hooks/useEnquiries";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { toast } from "sonner";
import { handleApiError } from "@/lib/apiError";
import EnquiriesPage from "@/features/enquiries/components/EnquiriesPage";

export default function EnquiriesRoutePage() {
  const { data: enquiries = [], isLoading, error } = useEnquiries();
  const { data: auth } = useAuth();
  const { mutateAsync: approve, isPending: isApprovePending } = useApproveEnquiry();
  const { mutateAsync: reject, isPending: isRejectPending } = useRejectEnquiry();
  const { mutateAsync: deleteEnquiry, isPending: isDeletePending } = useDeleteEnquiry();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"ALL" | EnquiryStatus>("ALL");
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
      isLoading={isLoading}
      isPending={isApprovePending || isRejectPending || isDeletePending}
      error={error}
      onApprove={(id) => approve(id, { onSuccess: () => toast.success("Enquiry approved"), onError: (err) => toast.error(handleApiError(err)) })}
      onReject={(id) => reject(id, { onSuccess: () => toast.success("Enquiry rejected"), onError: (err) => toast.error(handleApiError(err)) })}
      onDeleteConfirm={confirmDelete}
      onDeleteRequest={setPendingDeleteId}
      onSearchChange={setQuery}
      onStatusChange={setStatus}
      query={query}
      status={status}
      pendingDeleteId={pendingDeleteId}
      onDeleteDialogOpenChange={(open) => { if (!open) setPendingDeleteId(null); }}
      tenantId={auth?.user?.tenantId ?? ""}
    />
  );
}
