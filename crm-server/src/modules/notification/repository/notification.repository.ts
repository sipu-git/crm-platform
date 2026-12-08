import { NotificationStatus } from "../../../../generated/prisma/enums";
import { prisma } from "../../../../lib/prisma";

export interface CreateNotificationInput {
  channel: string;
  subject: string;
  message: string;
  status?: NotificationStatus;
  external_ref?: string;
  error_message?: string;
  sent_at?: Date;
}

export const notificationRepository = {
  findUnread(tenantId: string, userId: string) {
    return prisma.notification.findMany({
      where: { tenant_id: tenantId, recipient_id: userId, isRead: false },
      orderBy: { created_at: "desc" },
    });
  },

  findMany(tenantId: string, userId: string, options: { limit?: number; cursor?: string; page?: number } = {}) {
    const where = { tenant_id: tenantId, recipient_id: userId };
    if (options.page) {
      const limit = options.limit ?? 5;
      const skip = (options.page - 1) * limit;
      return Promise.all([
        prisma.notification.findMany({ where, skip, take: limit, orderBy: [{ created_at: "desc" }, { id: "desc" }] }),
        prisma.notification.count({ where }),
      ]).then(([data, total]) => ({ data, meta: { total, page: options.page!, limit, totalPages: Math.ceil(total / limit), hasNextPage: skip + data.length < total, hasPrevPage: options.page! > 1 } }));
    }
    return prisma.notification.findMany({
      where,
      orderBy: { created_at: "desc" },
      take: options.limit ?? 50,
      ...(options.cursor && {
        skip: 1,
        cursor: { id: options.cursor },
      }),
    });
  },

  findById(tenantId: string, id: string) {
    return prisma.notification.findFirst({
      where: { id, tenant_id: tenantId },
    });
  },

  findByExternalRef(tenantId: string, externalRef: string) {
    return prisma.notification.findFirst({
      where: { tenant_id: tenantId, external_ref: externalRef },
    });
  },

  create(tenantId: string, userId: string, input: CreateNotificationInput) {
    return prisma.notification.create({
      data: {
        tenant_id: tenantId,
        recipient_id: userId,
        channel: input.channel,
        subject: input.subject,
        message: input.message,
        status: input.status ?? NotificationStatus.PENDING,
        external_ref: input.external_ref ?? "",
        error_message: input.error_message ?? "",
        sent_at: input.sent_at ?? new Date(),
      },
    });
  },

  updateStatus(
    tenantId: string,
    id: string,
    status: NotificationStatus,
    options: { errorMessage?: string; externalRef?: string } = {}
  ) {
    return prisma.notification.updateMany({
      where: { id, tenant_id: tenantId },
      data: {
        status,
        error_message: options.errorMessage ?? "",
        external_ref: options.externalRef,
        sent_at: new Date(),
      },
    });
  },

  markRead(tenantId: string, userId: string, id: string) {
    return prisma.notification.updateMany({
      where: { id, tenant_id: tenantId, recipient_id: userId },
      data: { isRead: true },
    });
  },

  markAllRead(tenantId: string, userId: string) {
    return prisma.notification.updateMany({
      where: { tenant_id: tenantId, recipient_id: userId, isRead: false },
      data: { isRead: true },
    });
  },

  removeNotifications(tenantId: string, userId: string, messageId?: string[]) {
    return prisma.notification.deleteMany({
      where: {
        tenant_id: tenantId,
        recipient_id: userId,
        ...(messageId && messageId.length > 0 ? { id: { in: messageId } } : {}),
      }
    })

  }
};
