import type { Request, Response } from 'express';
import { notificationService } from '../services/notification.service';
import { z } from 'zod';

export const notificationController = {
  async listUnread(req: Request, res: Response) {
    const notifications = await notificationService.listUnread(req.tenantId!, req.auth!.userId);
    res.json(notifications);
  },

  async listAll(req: Request, res: Response) {
    const { limit, cursor } = req.query;
    const hasPagination = req.query.page !== undefined;
    const pagination = hasPagination ? z.object({
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(100).default(5),
    }).parse(req.query) : undefined;

    const notifications = await notificationService.getAllNotifications(
      req.tenantId!,
      req.auth!.userId,
      {
        limit: limit ? Number(limit) : undefined,
        cursor: typeof cursor === "string" ? cursor : undefined,
        ...pagination,
      }
    );
    res.json(notifications);
  },

  async markRead(req: Request, res: Response) {
    await notificationService.markAsRead(req.tenantId!, req.auth!.userId, req.params.id as string);
    res.status(204).send();
  },

  async markAllRead(req: Request, res: Response) {
    await notificationService.markAllAsRead(req.tenantId!, req.auth!.userId);
    res.status(204).send();
  },
  async removeAllNotification(req: Request, res: Response) {
    const {messageId}= req.body as {messageId?:string[]}
    await notificationService.removeNotification(req.tenantId!, req.auth?.userId!,messageId)
    res.status(200).send()
  }
};
