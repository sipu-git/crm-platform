import { NotificationStatus } from "../../../../generated/prisma/enums.js";
import { notificationRepository } from "../repository/notification.repository.js";
import { sendPush } from "../utils/push-worker.js";

export class NotificationNotFoundError extends Error {
  constructor(id: string) {
    super(`Notification ${id} not found`);
    this.name = "NotificationNotFoundError";
  }
}

export class InvalidNotificationInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidNotificationInputError";
  }
}

export interface SendNotificationInput {
  channel: string;
  subject: string;
  message: string;
  status: NotificationStatus;
  externalRef?: string;
}

function assertNonEmpty(value: string, field: string) {
  if (!value || !value.trim()) {
    throw new InvalidNotificationInputError(`${field} is required`);
  }
}

export const notificationService = {
  async listUnread(tenantId: string, userId: string) {
    return notificationRepository.findUnread(tenantId, userId);
  },

  async getAllNotifications(tenantId: string, userId: string, options?: { limit?: number; cursor?: string; page?: number }) {
    return notificationRepository.findMany(tenantId, userId, options);
  },

  async dispatch(tenantId: string, userId: string, input: SendNotificationInput) {
    assertNonEmpty(input.channel, "channel");
    assertNonEmpty(input.subject, "subject");
    assertNonEmpty(input.message, "message");

    if (!userId) {
      console.log("[dispatch] no recipient_id — skipping notification");
      return null;
    }

    const data: SendNotificationInput = {
      channel: input.channel,
      subject: input.subject,
      message: input.message,
      status: NotificationStatus.PENDING,
      externalRef: input.externalRef ?? "",
      // error_message: "",
      // sent_at: new Date(),
    };

    console.log("[dispatch] inserting notification with recipient_id:", JSON.stringify(userId), "length:", userId.length);
    const notification = await notificationRepository.create(tenantId, userId, data);
    console.log("[dispatch] notification row created:", notification.id);

    await sendPush(tenantId, notification);
    console.log("[dispatch] sendPush() completed");

    return notification;
  },

  async markSent(tenantId: string, id: string, externalRef: string) {
    const notification = await notificationRepository.findById(tenantId, id);
    if (!notification) {
      throw new NotificationNotFoundError(id);
    }

    const result = await notificationRepository.updateStatus(tenantId, id, NotificationStatus.SENT, { externalRef });

    if (result.count === 0) {
      throw new NotificationNotFoundError(id);
    }

    // emitToUser(notification.recipient_id, "notification:status", {
    //   id,
    //   status: NotificationStatus.SENT,
    //   externalRef,
    // });

    return result;
  },

  /**
   * Mark a notification as failed, storing the error reason.
   */
  async markFailed(tenantId: string, id: string, errorMessage: string) {
    const notification = await notificationRepository.findById(tenantId, id);
    if (!notification) {
      throw new NotificationNotFoundError(id);
    }

    const result = await notificationRepository.updateStatus(tenantId, id, NotificationStatus.FAILED, { errorMessage });

    return result;
  },

  /**
   * Mark a single notification as read, scoped to the requesting user.
   */
  async markAsRead(tenantId: string, userId: string, id: string) {
    const result = await notificationRepository.markRead(
      tenantId,
      userId,
      id
    );

    if (result.count === 0) {
      throw new NotificationNotFoundError(id);
    }

    return result;
  },

  async markAllAsRead(tenantId: string, userId: string) {
    const result = await notificationRepository.markAllRead(tenantId, userId);
    return result;
  },

  async removeNotification(tenantId: string, userId: string, messageId?: string[]) {
    const remove = await notificationRepository.removeNotifications(tenantId, userId, messageId)
    return remove;
  }
};
