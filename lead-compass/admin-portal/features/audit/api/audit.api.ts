import { api } from '@/api/client';
import { AuditLog } from '@/features/audit/types';
import { parsePaginatedResponse, type PaginatedResponse } from '@/lib/pagination';

export const fetchAuditLogs = async (page: number): Promise<PaginatedResponse<AuditLog>> => {
  const { data } = await api.get<unknown>('/audit', { params: { page, limit: 5 } });
  return parsePaginatedResponse(data);
};

