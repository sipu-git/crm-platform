import { AuditEntityType } from "../../../generated/prisma/enums.js";
import { prisma } from "../../../lib/prisma.js";

export const auditRepository = {
  create(
    tenantId: string,
    action: string,
    entityType: AuditEntityType,
    entityId: string,
    userId?: string,
    metadata?: unknown
  ) {
    return prisma.auditLogs.create({
      data: {
        tenant_id: tenantId,
        action,
        entityType,
        entityId,
        userId: userId ?? null,
        metaData: metadata === undefined ? undefined : JSON.stringify(metadata),
      },
    });
  },

  findHistory(tenantId: string, entityType?: AuditEntityType, entityId?: string, pagination?: { page: number; limit: number }) {
    const where = {
        tenant_id: tenantId,
        ...(entityType ? { entityType } : {}),
        ...(entityId ? { entityId } : {}),
      };
    if (!pagination) return prisma.auditLogs.findMany({ where,
      include: {
        user: { select: { id: true, full_name: true, email: true } },
      },
      orderBy: { created_at: "desc" },
      take: 200,
    });
    const skip = (pagination.page - 1) * pagination.limit;
    return Promise.all([
      prisma.auditLogs.findMany({ where, skip, take: pagination.limit, include: { user: { select: { id: true, full_name: true, email: true } } }, orderBy: { created_at: "desc" } }),
      prisma.auditLogs.count({ where }),
    ]).then(([data, total]) => ({ data, meta: { total, page: pagination.page, limit: pagination.limit, totalPages: Math.ceil(total / pagination.limit), hasNextPage: skip + data.length < total, hasPrevPage: pagination.page > 1 } }));
  },
};
