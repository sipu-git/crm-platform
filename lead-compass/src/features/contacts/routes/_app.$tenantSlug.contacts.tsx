import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
// features/contacts/pages/ContactsPage.tsx
import { useState } from "react";
import { toast } from "sonner";
import { Mail, Phone, Trash2 } from "lucide-react";
import { useContactsPage, useContactMutation } from "@/features/contacts/hooks/useContacts";
import { PageHeader, EmptyState, TableSkeleton, ListPagination } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { formatFullName } from "@/hooks/use-format";
import { useNavigate, useParams } from "react-router-dom";
import { getClientPage, PAGE_SIZE } from "@/lib/pagination";

export default function ContactsPage() {
  const [page, setPage] = useState(1);
  const { data: contactsResponse, isLoading: loading, isError } = useContactsPage(page);
  const contacts = contactsResponse?.data ?? [];
  const pageResult = contactsResponse?.meta
    ? { items: contacts, meta: contactsResponse.meta }
    : getClientPage(contacts, page, PAGE_SIZE);
  const { delete: deleteContact } = useContactMutation();
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const { tenantSlug = "" } = useParams<{ tenantSlug: string; leadId: string }>();
  const navigate = useNavigate();

  const confirmDelete = async () => {
    if (!pendingDeleteId) return;
    try {
      await deleteContact.mutateAsync(pendingDeleteId);
      toast.success("Contact removed");
    } catch (error) {
      toast.error(typeof error === "string" ? error : "Failed to remove contact");
    } finally {
      setPendingDeleteId(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="Contacts"
        description="People and customer relationships in your workspace."
      />

      <div className="p-6">
        {isError && <p role="alert" className="mb-3 text-sm text-destructive">Could not load contacts. Please try again.</p>}
        {loading && !contacts.length && <TableSkeleton rows={PAGE_SIZE} cols={6} />}

        {!loading && !pageResult.items.length && (
          <EmptyState
            title="No contacts yet"
            description="Contacts are created automatically when a lead comes in."
          />
        )}

        {!!pageResult.items.length && (
          <div className="overflow-hidden  rounded-md border-[0.5] bg-card">
            <div className="overflow-x-auto scroller-hide rounded-lg border bg-card">
              <Table className="w-full text-sm">
                <TableHeader className="bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                  <TableRow>
                    <TableHead className="px-3 py-2 font-medium">Name</TableHead>
                    <TableHead className="px-3 py-2 font-medium">Designation</TableHead>
                    <TableHead className="px-3 py-2 font-medium">Email</TableHead>
                    <TableHead className="px-3 py-2 font-medium">Phone</TableHead>
                    <TableHead className="px-3 py-2 font-medium">Leads</TableHead>
                    <TableHead className="px-3 py-2 font-medium" >Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y-[0.5px]">
                  {pageResult.items.map((contact) => (
                    <TableRow key={contact.id} className="hover:bg-muted/40">
                      <TableCell className="px-3 py-3 font-medium">
                        {formatFullName(contact.first_name, contact.last_name)}
                      </TableCell>
                      <TableCell className="px-3 py-3 text-muted-foreground">
                        {contact.designation || "—"}
                      </TableCell>
                      <TableCell className="px-3 py-3 text-muted-foreground">
                        {contact.email ? (
                          <span className="inline-flex items-center gap-1">
                            <Mail className="h-3.5 w-3.5" />
                            {contact.email}
                          </span>
                        ) : (
                          "—"
                        )}
                      </TableCell>
                      <TableCell className="px-3 py-3 text-muted-foreground">
                        {contact.phone ? (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3.5 w-3.5" />
                            {contact.phone}
                          </span>
                        ) : (
                          "—"
                        )}
                      </TableCell>
                      <TableCell className="px-3 py-3">
                        {contact._count?.lead ?? 0}
                      </TableCell>
                      <TableCell className="px-3 py-3">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setPendingDeleteId(contact.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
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

      <AlertDialog open={!!pendingDeleteId} onOpenChange={(open) => !open && setPendingDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this contact?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the contact record. Any linked leads or deals will keep their history but lose this reference.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete contact</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
