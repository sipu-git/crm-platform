import { prisma } from "../../../lib/prisma"
import { LeadStatus } from "../../../generated/prisma/enums.js";
import { ApiError } from "../../shared/utils/ApiError";
import { eventBus } from "../../shared/event-bus/index.js";
import redisService from "../../shared/redis/caching.js";
import { companyContactResolver } from "../projects/utils/resolver.util.js";
import { leadsRepository } from "../lead/repository/lead.repository";
import { enquiryRepository } from "./enquiry.repository";
import { EnquiryInput } from "./enquiry.schema"

export const enquiryService = {
  async createEnquiry(input: EnquiryInput) {
    return prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.findUnique({ where: { id: input.tenantId }, select: { id: true } });
      if (!tenant) throw ApiError.notFound('Tenant not found');
      return enquiryRepository.create(tx, tenant.id, input);
    });
  },
  async listEnquiry(tenantId: string, page = 1, limit = 5, search?: string, status?: string) {
    return prisma.$transaction((tx) => enquiryRepository.viewEnquiry(tx, tenantId, page, limit, search, status));
  },
  async getEnquirySummary(tenantId: string, month?: string) {
    return prisma.$transaction((tx) => enquiryRepository.viewEnquirySummary(tx, tenantId, month));
  },
  async findById(tenantId: string, id: string) {
    return prisma.$transaction((tx) => enquiryRepository.findById(tx, tenantId, id));
  },
  async markEnquiryAsApproved(tenantId: string, userId: string, enquiryId: string) {
    const result = await prisma.$transaction(async (tx) => {
      const staffUser = await enquiryRepository.findUserInTenant(tx, tenantId, userId);
      if (!staffUser) throw ApiError.forbidden('You are not authorized to approve enquiries for this tenant');
      const enquiry = await enquiryRepository.findById(tx, tenantId, enquiryId);
      if (!enquiry) throw ApiError.notFound('Enquiry not found');

      if (enquiry.lead_id) {
        const linkedLead = await tx.leads.findFirst({ where: { id: enquiry.lead_id, tenant_id: tenantId }, select: { id: true } });
        if (!linkedLead) throw ApiError.badRequest('The enquiry lead link is invalid for this tenant');
        if (!enquiry.isApproved) {
          const updated = await enquiryRepository.markApproved(tx, tenantId, enquiryId, linkedLead.id, false, linkedLead.id);
          if (updated.count !== 1) throw ApiError.conflict("This enquiry changed while it was being approved. Refresh and try again.");
        }
        return { enquiry: await enquiryRepository.findById(tx, tenantId, enquiryId), leadId: linkedLead.id, created: false };
      }

      const company = await companyContactResolver.resolveCompany(
        tx, tenantId, staffUser.id, undefined, enquiry.company_name, enquiry.source,
      );
      const contact = await companyContactResolver.resolveContact(tx, tenantId, staffUser.id, company.id, undefined, {
        first_name: enquiry.first_name ?? undefined,
        last_name: enquiry.last_name ?? undefined,
        email: enquiry.email?.trim().toLowerCase() || undefined,
        phone: enquiry.phone ?? undefined,
        designation: enquiry.designation ?? undefined,
      });
      const lead = await leadsRepository.create(tx, tenantId, company.id, contact.id, staffUser.id, {
        company_name: company.name,
        project_name: enquiry.project_name?.trim() || 'New enquiry',
        ...(enquiry.project_type ? { project_type: enquiry.project_type } : {}),
        source: enquiry.source,
        status: LeadStatus.NEW,
      });
      const updated = await enquiryRepository.markApproved(tx, tenantId, enquiryId, lead.id, enquiry.isApproved);
      if (updated.count !== 1) throw ApiError.conflict('This enquiry was approved by another request. Refresh and try again.');
      return { enquiry: await enquiryRepository.findById(tx, tenantId, enquiryId), leadId: lead.id, created: true };
    });

    if (result.created) {
      await Promise.all([
        redisService.deleteByPattern(`lead-get-${tenantId}-*`),
        redisService.deleteByPattern(`lead-list-${tenantId}-*`),
        redisService.deleteByPattern(`company-list-${tenantId}-*`),
        redisService.deleteByPattern(`contact-list-${tenantId}-*`),
      ]);
      eventBus.emit('lead.created', { tenantId, leadId: result.leadId, userId });
    }
    return result.enquiry;
  },
  async markRemoved(tenantId: string, userId: string, enquiryId: string) {
    return prisma.$transaction(async (tx) => {
      const staffUser = await enquiryRepository.findUserInTenant(tx, tenantId, userId);
      if (!staffUser) throw ApiError.forbidden('You are not authorized to remove enquiries for this tenant');
      const enquiry = await enquiryRepository.findById(tx, tenantId, enquiryId);
      if (!enquiry) throw ApiError.notFound('Enquiry not found');
      if (enquiry.enquiryStatus === "REJECTED") throw ApiError.badRequest('Enquiry has already been rejected');
      await enquiryRepository.markRejected(tx, tenantId, enquiryId);
      return enquiryRepository.findById(tx, tenantId, enquiryId);
    });
  },
  async dropEnquiry(tenantId: string, userId: string, enquiryId: string) {
    return prisma.$transaction(async (tx) => {
      const staffUser = await enquiryRepository.findUserInTenant(tx, tenantId, userId);
      if (!staffUser) throw ApiError.forbidden('You are not authorized to remove enquiries for this tenant');
      const enquiry = await enquiryRepository.findById(tx, tenantId, enquiryId);
      if (!enquiry) throw ApiError.notFound('Enquiry not found');
      await enquiryRepository.dropEnquiry(tx, tenantId, enquiryId);
      return { id: enquiryId };
    });
  },
}
