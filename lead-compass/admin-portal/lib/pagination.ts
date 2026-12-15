export const PAGE_SIZE = 5;

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta?: PaginationMeta;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export function isPaginationMeta(value: unknown): value is PaginationMeta {
  if (!value || typeof value !== "object") return false;
  const meta = value as Partial<PaginationMeta>;
  return typeof meta.total === "number"
    && typeof meta.page === "number"
    && typeof meta.limit === "number"
    && typeof meta.totalPages === "number"
    && typeof meta.hasNextPage === "boolean"
    && typeof meta.hasPrevPage === "boolean";
}

export function parsePaginatedResponse<T>(payload: unknown): PaginatedResponse<T> {
  if (Array.isArray(payload)) return { data: payload as T[] };
  if (!payload || typeof payload !== "object") throw new Error("Invalid paginated list response");

  const record = payload as Record<string, unknown>;
  const result = record.data;
  if (Array.isArray(result)) {
    return { data: result as T[], meta: isPaginationMeta(record.meta) ? record.meta : undefined };
  }
  if (result && typeof result === "object") {
    const nested = result as Record<string, unknown>;
    if (Array.isArray(nested.data)) {
      return { data: nested.data as T[], meta: isPaginationMeta(nested.meta) ? nested.meta : undefined };
    }
  }
  throw new Error("Invalid paginated list response");
}

export function getClientPage<T>(items: T[], page: number, limit = PAGE_SIZE) {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  return {
    items: items.slice((currentPage - 1) * limit, currentPage * limit),
    meta: {
      total,
      page: currentPage,
      limit,
      totalPages,
      hasPrevPage: currentPage > 1,
      hasNextPage: currentPage < totalPages,
    } satisfies PaginationMeta,
  };
}
