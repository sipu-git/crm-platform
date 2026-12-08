import { PrismaClientTx } from "../../../shared/utils/prisma.types";
import { parseBudgetToDecimal } from "../../projects/utils/parseBudgets";
import { Prisma } from "../../../../generated/prisma/client";

export async function getEnquiryBudgetForLead(tx: PrismaClientTx, tenantId: string, leadId: string): Promise<Prisma.Decimal | null> {
  if (!leadId) return null;

  const linkedEnquiry = await tx.enquiry.findFirst({
    where: { tenant_id: tenantId, lead_id: leadId },
    select: { budget: true },
  });
  if (linkedEnquiry?.budget) {
    const amount = parseBudgetToDecimal(linkedEnquiry.budget);
    if (amount && amount.toNumber() > 0) return amount;
  }

  // Legacy projects retain their original enquiry relation.
  const projectWithEnquiry = await tx.project.findFirst({
    where: { tenant_id: tenantId, originating_lead_id: leadId },
    select: { enquiry: { select: { budget: true } } },
  });
  if (projectWithEnquiry?.enquiry?.budget) {
    const amount = parseBudgetToDecimal(projectWithEnquiry.enquiry.budget);
    if (amount && amount.toNumber() > 0) return amount;
  }

  // Compatibility fallback for leads created before explicit enquiry links.
  const lead = await tx.leads.findFirst({
    where: { tenant_id: tenantId, id: leadId },
    include: { contact: true },
  });
  if (!lead) return null;

  const enquiry = await tx.enquiry.findFirst({
    where: {
      tenant_id: tenantId,
      OR: [
        ...(lead.contact?.email ? [{ email: lead.contact.email }] : []),
        ...(lead.company_name ? [{ company_name: lead.company_name }] : []),
      ],
    },
    select: { budget: true },
    orderBy: { created_at: "desc" },
  });
  if (!enquiry?.budget) return null;
  const amount = parseBudgetToDecimal(enquiry.budget);
  return amount && amount.toNumber() > 0 ? amount : null;
}