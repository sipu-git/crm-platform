import { ProjectEnquiryStatus } from "../../../generated/prisma/enums";
import { PrismaClientTx } from "../../shared/utils/prisma.types";
import { getMonthRange } from "./utils/month.util";
import { EnquiryInput } from "./enquiry.schema";

export const enquiryRepository = {
    create(tx: PrismaClientTx, tenantId: string, input: EnquiryInput) {
        return tx.enquiry.create({
            data: {
                tenant_id: tenantId,
                company_name: input.company_name,
                first_name: input.first_name,
                last_name: input.last_name,
                email: input.email,
                phone: input.phone,
                designation: input.designation,
                project_name: input.project_name,
                project_type: input.project_type,
                source: input.source,
                isApproved: false,
                enquiryStatus: ProjectEnquiryStatus.PENDING,
                ...(input.timeline ? { timeline: input.timeline } : {}),
                ...(input.budget ? { budget: input.budget } : {}),
                ...(input.description ? { description: input.description } : {}),
            },
        });
    },

    async viewEnquiry(tx: PrismaClientTx, tenantId: string, page: number, limit: number, search?: string, status?: string) {
        const where = {
            tenant_id: tenantId,
            ...(status ? { enquiryStatus: status as any } : {}),
            ...(search ? {
                OR: [
                    { company_name: { contains: search, mode: "insensitive" as const } },
                    { first_name: { contains: search, mode: "insensitive" as const } },
                    { last_name: { contains: search, mode: "insensitive" as const } },
                    { email: { contains: search, mode: "insensitive" as const } },
                    { project_name: { contains: search, mode: "insensitive" as const } },
                ]
            } : {}),
        };
        const skip = (page - 1) * limit;
        const [data, total] = await Promise.all([
            tx.enquiry.findMany({ where, skip, take: limit, orderBy: [{ created_at: "desc" }, { id: "desc" }] }),
            tx.enquiry.count({ where }),
        ]);
        return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit), hasNextPage: skip + data.length < total, hasPrevPage: page > 1 } };
    },

    async viewEnquirySummary(tx: PrismaClientTx, tenantId: string, month?: string) {
        const tenantWhere = { tenant_id: tenantId };
        const { start, end } = getMonthRange(month);
        const monthWhere = { ...tenantWhere, created_at: { gte: start, lt: end } };
        const [total, approved, rejected, pending,
             inReview, monthTotal, monthApproved, monthInReview, sourceCounts] = await Promise.all([
            tx.enquiry.count({ where: tenantWhere }),
            tx.enquiry.count({ where: { ...tenantWhere, enquiryStatus: ProjectEnquiryStatus.APPROVED } }),
            tx.enquiry.count({ where: { ...tenantWhere, enquiryStatus: ProjectEnquiryStatus.REJECTED } }),
            tx.enquiry.count({ where: { ...tenantWhere, enquiryStatus: ProjectEnquiryStatus.PENDING } }),
            tx.enquiry.count({ where: { ...tenantWhere, enquiryStatus: ProjectEnquiryStatus.IN_REVIEW } }),
            tx.enquiry.count({ where: monthWhere }),
            tx.enquiry.count({ where: { ...monthWhere, enquiryStatus: ProjectEnquiryStatus.APPROVED } }),
            tx.enquiry.count({ where: { ...monthWhere, enquiryStatus: ProjectEnquiryStatus.IN_REVIEW } }),
            tx.enquiry.groupBy({
                by: ["source"],
                where: tenantWhere,
                _count: { _all: true },
            }),
        ]);

        const bySource = Object.fromEntries(sourceCounts.map(({ source, _count }) => [source, _count._all]));
        return {
            total,
            approved,
            rejected,
            pending,
            inReview,
            thisMonth: { total: monthTotal, approved: monthApproved, inReview: monthInReview },
            bySource,
        };
    },

    findById(tx: PrismaClientTx, tenantId: string, enquiryId: string) {
        return tx.enquiry.findFirst({ where: { id: enquiryId, tenant_id: tenantId } });
    },

    findUserInTenant(tx: PrismaClientTx, tenantId: string, userId: string) {
        return tx.user.findFirst({ where: { tenantId, id: userId } });
    },

    markApproved(tx: PrismaClientTx, tenantId: string, enquiryId: string, leadId: string, expectedApproved: boolean, expectedLeadId: string | null = null) {
        return tx.enquiry.updateMany({
            where: { id: enquiryId, tenant_id: tenantId, lead_id: expectedLeadId, isApproved: expectedApproved },
            data: { lead_id: leadId, enquiryStatus: ProjectEnquiryStatus.APPROVED, isApproved: true },
        });
    },

    markRejected(tx: PrismaClientTx, tenantId: string, enquiryId: string) {
        return tx.enquiry.updateMany({
            where: { id: enquiryId, tenant_id: tenantId },
            data: { enquiryStatus: ProjectEnquiryStatus.REJECTED, isApproved: false },
        });
    },

    dropEnquiry(tx: PrismaClientTx, tenantId: string, enquiryId: string) {
        return tx.enquiry.deleteMany({ where: { id: enquiryId, tenant_id: tenantId } });
    },
};
