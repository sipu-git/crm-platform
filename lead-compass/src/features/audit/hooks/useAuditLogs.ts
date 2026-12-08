import { useQuery } from '@tanstack/react-query';
import { fetchAuditLogs } from '@/features/audit/api/audit.api';

export const useAuditLogs = (page: number) => {
  return useQuery({
    queryKey: ['audit', 'logs', page],
    queryFn: () => fetchAuditLogs(page),
    placeholderData: (previous) => previous,
    staleTime: 5 * 60_000,
  });
};

