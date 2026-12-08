import type { Request, Response } from 'express';
import { ApiError } from '../../../shared/utils/ApiError.js';
import { successResponse } from '../../../shared/utils/ApiResponse.js';
import { listInvoicesQuerySchema } from '../validations/invoice.schema.js';
import { invoiceService } from '../services/invoice.service.js';

function getId(req: Request): string {
  const { id } = req.params;
  if (typeof id !== 'string') throw ApiError.notFound('Contact not found');
  return id;
}

export const invoiceController = {
  async list(req: Request, res: Response) {
    const parsed = listInvoicesQuerySchema.parse(req.query);
    if (!req.auth) throw ApiError.unauthorized('Not authenticated');
    const invoices = await invoiceService.list(req.auth.tenantId, req.auth, parsed.status, parsed.dealId,
      parsed.page === undefined && parsed.limit === undefined ? undefined : parsed.page ?? 1,
      parsed.page === undefined && parsed.limit === undefined ? undefined : parsed.limit ?? 5);
    return res.status(200).json(successResponse("Invoices fetched successfully!", invoices));
  },

  async getById(req: Request, res: Response) {
    if (!req.auth) throw ApiError.unauthorized('Not authenticated');
    const invoice = await invoiceService.getById(req.tenantId!, getId(req), req.auth);
    return res.status(200).json(successResponse("Invoice fetched successfully!", invoice));
  },
  async viewOwnInvoice(req: Request, res: Response) {
    if (!req.auth) throw ApiError.unauthorized('Not authenticated');
    const hasPagination = req.query.page !== undefined || req.query.limit !== undefined;
    const page = hasPagination ? Math.max(1, Number(req.query.page) || 1) : undefined;
    const limit = hasPagination ? Math.min(100, Math.max(1, Number(req.query.limit) || 5)) : undefined;
    const invoice = await invoiceService.viewOwnInvoice(req.auth.tenantId, req.auth.userId!, page, limit);
    return res.status(200).json(successResponse("Invoice fetched successfully!", invoice));
  },
  async modifyInvoice(req: Request, res: Response) {
    const invoice = await invoiceService.updateInvoice(req.tenantId!, getId(req), req.body, req.auth?.userId);
    return res.status(201).json(successResponse("Invoice modified successfully!", invoice));
  },
  async markPaid(req: Request, res: Response) {
    const invoice = await invoiceService.markPaid(req.tenantId!, getId(req), req.auth?.userId);
    return res.status(200).json(successResponse("Invoices marked successfully!", invoice));
  },
  async dropInvoice(req: Request, res: Response) {
    const invoice = await invoiceService.removeInvoice(req.tenantId!, getId(req), req.auth?.userId);
    return res.status(200).json(successResponse("Invoice deleted successfully!", invoice));
  },
};
