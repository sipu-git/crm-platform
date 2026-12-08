import { Request, Response } from "express";
import { activityService } from "./activity.service.js";
import { createActivitySchema, updateActivitySchema, listActivitiesQuerySchema } from "./activity.schema.js";
import { successResponse } from "../../shared/utils/ApiResponse.js";
import { z } from "zod";

export const activityController = {
  async list(req: Request, res: Response) {
    const query = listActivitiesQuerySchema.parse(req.query);
    const activities = await activityService.list(req.tenantId!, query, req.auth!);
    return res.status(200).json(successResponse("Activities fetched successfully!", activities));
  },

  async getById(req: Request, res: Response) {
    const id = req.params.id as string;
    if (!id) {
      return res.status(400).json({ message: "Activity id is required" });
    }
    const activity = await activityService.getById(req.tenantId!, id, req.auth!);
    return res.status(200).json(successResponse("Activity fetched successfully!", activity));
  },

  async create(req: Request, res: Response) {
    const data = createActivitySchema.parse(req.body);
    const activity = await activityService.create(req.tenantId!, req.auth?.userId!, data);
    return res.status(201).json(successResponse("Activity created successfully!", activity));
  },

  async update(req: Request, res: Response) {
    const id = req.params.id as string;
    if (!id) {
      return res.status(400).json({ message: "Activity id is required" });
    }
    const data = updateActivitySchema.parse(req.body);
    const activity = await activityService.update(req.tenantId!, id, data, req.auth!);
    return res.status(200).json(successResponse("Activity updated successfully!", activity));
  },

  async complete(req: Request, res: Response) {
    const id = req.params.id as string;
    if (!id) {
      return res.status(400).json({ message: "Activity id is required" });
    }
    const activity = await activityService.complete(req.auth?.tenantId!, id, req.auth!);
    return res.status(200).json(successResponse("Activity marked as completed!", activity));
  },

  async getOwnActivities(req: Request, res: Response) {
  const hasPagination = req.query.page !== undefined || req.query.limit !== undefined;
  const pagination = hasPagination ? z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(5),
  }).parse(req.query) : undefined;
  const response = await activityService.viewOwnActivities(req.auth?.tenantId!, req.auth?.userId!, pagination);
  return res.status(200).json(successResponse("Own activities fetched successfully!", response));
  },

  async remove(req: Request, res: Response) {
    const id = req.params.id as string;
    if (!id) {
      return res.status(400).json({ message: "Activity id is required" });
    }
    await activityService.delete(req.auth?.tenantId!, id, req.auth!);
    return res.status(200).json(successResponse("Activity deleted successfully!", null));
  },
};
