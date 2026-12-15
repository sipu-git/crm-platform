import type { Request, Response } from 'express';
import { enquiryService } from './enquiry.service.js';
import { successResponse } from '../../shared/utils/ApiResponse.js';
import { ApiError } from '../../shared/utils/ApiError.js';
import { z } from 'zod';

export const enquiryController = {
  async createEnquiry(req: Request, res: Response) {
    const enquiry = await enquiryService.createEnquiry((req as any).validated?.body ?? req.body);
    return res.status(201).json(successResponse('Enquiry created', { id: enquiry.id }));
  },

  async list(req: Request, res: Response) {
    const { page, limit, search, status } = z.object({
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(100).default(5),
      search: z.string().trim().optional(),
      status: z.enum(["PENDING", "IN_REVIEW", "APPROVED", "REJECTED"]).optional(),
    }).parse(req.query);
    const enquiries = await enquiryService.listEnquiry(req.auth!.tenantId, page, limit, search, status);
    return res.status(200).json(successResponse('Enquiries found', enquiries));
  },

  async summary(req: Request, res: Response) {
    const { month } = z.object({
      month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).optional(),
    }).parse(req.query);
    const summary = await enquiryService.getEnquirySummary(req.auth!.tenantId, month);
    return res.status(200).json(successResponse('Enquiry summary found', summary));
  },
  async getById(req: Request, res: Response) {
    const { id } = req.params;
    if (!id) throw ApiError.badRequest('Enquiry id is required');

    const enquiry = await enquiryService.findById(req.auth!.tenantId, id as string);
    if (!enquiry) throw ApiError.notFound('Enquiry not found');

    return res.status(200).json(successResponse('Enquiry found', enquiry));
  },

  async approve(req: Request, res: Response) {
    const { id } = req.params;
    if (!id) throw ApiError.badRequest('Enquiry id is required');

    const enquiry = await enquiryService.markEnquiryAsApproved(req.auth?.tenantId!, req.auth?.userId!, id as string);
    return res.status(200).json(successResponse('Enquiry approved', enquiry));
  },

  async markRemoved(req: Request, res: Response) {
    const { id } = req.params;
    if (!id) throw ApiError.badRequest('Enquiry id is required');
    const enquiry = await enquiryService.markRemoved(req.auth?.tenantId!, req.auth?.userId!, id as string);
    return res.status(200).json(successResponse('Enquiry rejected', enquiry));
  },

  async remove(req: Request, res: Response) {
    const { id } = req.params;
    if (!id) throw ApiError.badRequest('Enquiry id is required');
    const enquiry = await enquiryService.dropEnquiry(req.auth?.tenantId!, req.auth?.userId!, id as string);
    return res.status(200).json(successResponse('Enquiry deleted', enquiry));
  },
};

