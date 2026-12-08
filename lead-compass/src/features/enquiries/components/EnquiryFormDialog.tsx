import { useState } from "react";
import { Building2, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCreateEnquiry } from "@/features/enquiries/hooks/useEnquiries";
import type { CreateEnquiryInput, EnquirySource, ProjectType } from "@/features/enquiries/types/enquiry.types";
import { handleApiError } from "@/lib/apiError";

const projectTypes: { value: ProjectType; label: string }[] = [
  { value: "Web_Application", label: "Web application" },
  { value: "Mobile_Application", label: "Mobile application" },
  { value: "Desktop_Application", label: "Desktop application" },
  { value: "SaaS_Platform", label: "SaaS platform" },
  { value: "AI_ML_Application", label: "AI / machine learning" },
  { value: "Automation_System", label: "Automation" },
  { value: "IoT_Application", label: "IoT application" },
];

const sources: { value: EnquirySource; label: string }[] = [
  { value: "WEBSITE", label: "Website" },
  { value: "REFERRAL", label: "Referral" },
  { value: "SOCIAL", label: "Social media" },
  { value: "COLD_CALL", label: "Cold call" },
  { value: "EVENT", label: "Event" },
  { value: "PARTNER", label: "Partner" },
];

const emptyForm = {
  company_name: "",
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  designation: "",
  project_name: "",
  project_type: "" as ProjectType | "",
  source: "WEBSITE" as EnquirySource,
  budget: "",
  timeline: "",
  description: "",
};

export function EnquiryFormDialog({
  open,
  onOpenChange,
  tenantId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tenantId: string;
}) {
  const [form, setForm] = useState(emptyForm);
  const createEnquiry = useCreateEnquiry();
  const set = (key: keyof typeof emptyForm, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!tenantId || createEnquiry.isPending) return;
    const input: CreateEnquiryInput = {
      tenantId,
      company_name: form.company_name.trim(),
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim() || undefined,
      email: form.email.trim() || undefined,
      phone: form.phone.trim() || undefined,
      designation: form.designation.trim() || undefined,
      project_name: form.project_name.trim(),
      project_type: form.project_type || undefined,
      source: form.source,
      budget: form.budget.trim() || undefined,
      timeline: form.timeline.trim() || undefined,
      description: form.description.trim() || undefined,
    };

    try {
      await createEnquiry.mutateAsync(input);
      toast.success("Enquiry added");
      setForm(emptyForm);
      onOpenChange(false);
    } catch (error) {
      toast.error(handleApiError(error));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto border-border sm:max-w-2xl">
        <DialogHeader>
          <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-lg border bg-muted/50 text-primary">
            <Building2 className="h-5 w-5" />
          </div>
          <DialogTitle>Add an enquiry</DialogTitle>
          <DialogDescription>Capture who reached out and what they need. The enquiry will be saved to this workspace.</DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-5">
          <section className="space-y-3">
            <h3 className="text-sm font-medium">Contact information</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="First name" required>
                <Input autoFocus autoComplete="given-name" placeholder="e.g. Priya" value={form.first_name} onChange={(e) => set("first_name", e.target.value)} maxLength={150} required />
              </Field>
              <Field label="Last name">
                <Input autoComplete="family-name" placeholder="e.g. Shah" value={form.last_name} onChange={(e) => set("last_name", e.target.value)} maxLength={150} />
              </Field>
              <Field label="Company" required>
                <Input autoComplete="organization" placeholder="e.g. Acme Labs" value={form.company_name} onChange={(e) => set("company_name", e.target.value)} maxLength={200} required />
              </Field>
              <Field label="Job title">
                <Input autoComplete="organization-title" placeholder="e.g. Product manager" value={form.designation} onChange={(e) => set("designation", e.target.value)} maxLength={200} />
              </Field>
              <Field label="Email">
                <Input type="email" autoComplete="email" placeholder="name@company.com" value={form.email} onChange={(e) => set("email", e.target.value)} maxLength={254} />
              </Field>
              <Field label="Phone">
                <Input type="tel" autoComplete="tel" placeholder="e.g. +1 555 010 1000" value={form.phone} onChange={(e) => set("phone", e.target.value)} maxLength={30} />
              </Field>
            </div>
          </section>

          <section className="space-y-3 border-t pt-4">
            <h3 className="text-sm font-medium">Request details</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Request name" required>
                <Input placeholder="e.g. Customer portal redesign" value={form.project_name} onChange={(e) => set("project_name", e.target.value)} maxLength={200} required />
              </Field>
              <Field label="Request type">
                <Select value={form.project_type} onValueChange={(value) => set("project_type", value === "none" ? "" : value)}>
                  <SelectTrigger><SelectValue placeholder="Choose a type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Not specified</SelectItem>
                    {projectTypes.map((type) => <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Source">
                <Select value={form.source} onValueChange={(value) => set("source", value)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{sources.map((source) => <SelectItem key={source.value} value={source.value}>{source.label}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Budget">
                <Input value={form.budget} onChange={(e) => set("budget", e.target.value)} placeholder="e.g. $10,000" maxLength={100} />
              </Field>
              <Field label="Expected timeline">
                <Input value={form.timeline} onChange={(e) => set("timeline", e.target.value)} placeholder="e.g. This quarter" maxLength={150} />
              </Field>
              <Field label="Notes" className="sm:col-span-2">
                <Textarea value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="What should the team know?" maxLength={400} className="min-h-24 resize-y" />
              </Field>
            </div>
          </section>

          <DialogFooter className="gap-2 border-t pt-4 sm:justify-between">
            <p className="self-center text-xs text-muted-foreground">Required: contact, company, and request name</p>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={!tenantId || createEnquiry.isPending}>
                {createEnquiry.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                Add enquiry
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, required, className, children }: { label: string; required?: boolean; className?: string; children: React.ReactNode }) {
  return <div className={`space-y-2 ${className ?? ""}`}><Label>{label}{required && <span className="ml-1 text-destructive">*</span>}</Label>{children}</div>;
}
