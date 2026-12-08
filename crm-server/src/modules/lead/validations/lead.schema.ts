import { z } from 'zod';
import { LeadStatus, Source } from '../../../../generated/prisma/enums.js';

export const createLeadSchema = z.object({
  source: z.enum(Source).default(Source.OTHER),
  project_name: z.string().min(1),
  project_type: z.string().optional(),
  company_name: z.string().min(1),
  status: z.enum(LeadStatus).default(LeadStatus.NEW),
  assigned_to: z.string().cuid().optional()
});

export const updateLeadStatusSchema = z.object({
  status: z.enum(LeadStatus)
});

export const leadFiltersSchema = z.object({
  status: z.nativeEnum(LeadStatus).optional(),
  source: z.nativeEnum(Source).optional(),
  assignedTo: z.string().optional(),
  search: z.string().optional(),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(5),
});

export const leadListQuerySchema = leadFiltersSchema.merge(paginationSchema);
export const searchLeadsQuerySchema = z.object({
  query: z.string().trim().min(1, "Search query is required"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().positive().max(100).default(5),
  status: z.nativeEnum(LeadStatus).optional(),
});

export const updateLeadSchema = createLeadSchema.partial()

export type UpdateLeadInput = z.infer<typeof updateLeadSchema>;
export type CreateLeadInput = z.infer<typeof createLeadSchema>;
export type LeadFilters = z.infer<typeof leadFiltersSchema>;
