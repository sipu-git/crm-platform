import { api } from "@/api/client";
import { parsePaginatedResponse, type PaginatedResponse, type PaginationParams } from "@/lib/pagination";
import type { CreateEnquiryInput, Enquiry, EnquirySummary, EnquiryStatus } from "../types/enquiry.types";

const subUrl = "/enquiry";

type EnquiryApprovalResult = { id: string };
type EnquiryCreateResult = { id: string };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function summarizeRows(rows: Enquiry[]): EnquirySummary {
  const summary: EnquirySummary = { total: rows.length, pending: 0, inReview: 0, approved: 0, rejected: 0 };
  const statusKeys: Record<EnquiryStatus, keyof EnquirySummary> = {
    PENDING: "pending",
    IN_REVIEW: "inReview",
    APPROVED: "approved",
    REJECTED: "rejected",
  };
  for (const row of rows) {
    if (row.enquiryStatus in statusKeys) summary[statusKeys[row.enquiryStatus]] += 1;
  }
  return summary;
}

function normalizeSummary(payload: unknown): EnquirySummary {
  if (Array.isArray(payload)) {
    return summarizeRows(payload.filter((row): row is Enquiry => isRecord(row) && typeof row.enquiryStatus === "string"));
  }

  if (!isRecord(payload)) return summarizeRows([]);

  const entries: Array<[string, unknown]> = [];
  const visit = (value: Record<string, unknown>) => {
    for (const [key, nested] of Object.entries(value)) {
      if (isRecord(nested)) visit(nested);
      else entries.push([key.toLowerCase().replace(/[^a-z0-9]/g, ""), nested]);
    }
  };
  visit(payload);

  const read = (aliases: string[]) => {
    const entry = entries.find(([key]) => aliases.includes(key));
    const value = entry?.[1];
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) return Number(value);
    return 0;
  };

  const pending = read(["pending", "pendingcount", "pendingenquiries", "totalpending", "countpending"]);
  const inReview = read(["inreview", "inreviewcount", "inreviewenquiries", "totalinreview", "countinreview", "review"]);
  const approved = read(["approved", "approvedcount", "approvedenquiries", "totalapproved", "countapproved"]);
  const rejected = read(["rejected", "rejectedcount", "rejectedenquiries", "totalrejected", "countrejected"]);
  const total = read(["total", "totalcount", "totalenquiries", "allenquiries", "count"]);

  return { total: total || pending + inReview + approved + rejected, pending, inReview, approved, rejected };
}

export const enquiriesApi = {
  getAll: async (): Promise<Enquiry[]> => {
    const response = await api.get<{ data: Enquiry[] }>(subUrl);
    return response.data.data;
  },
  getPage: async (params: PaginationParams): Promise<PaginatedResponse<Enquiry>> => {
    return parsePaginatedResponse((await api.get<unknown>(subUrl, { params })).data);
  },
  getSummarized: async (): Promise<EnquirySummary> => {
    const response = await api.get<unknown>(`${subUrl}/summarize`);
    const body = response.data;
    const payload = isRecord(body) && "data" in body ? body.data : body;
    return normalizeSummary(payload);
  },
  getById: async (id: string): Promise<Enquiry> => {
    const response = await api.get<{ data: Enquiry }>(`${subUrl}/${id}`);
    return response.data.data;
  },

  create: async (input: CreateEnquiryInput): Promise<EnquiryCreateResult> => {
    const response = await api.post<{ data: EnquiryCreateResult }>(subUrl, input);
    return response.data.data;
  },

  approve: async (id: string): Promise<EnquiryApprovalResult> => {
    const response = await api.patch<{ data: EnquiryApprovalResult }>(`${subUrl}/approve/${id}`);
    return response.data.data;
  },

  reject: async (id: string): Promise<Enquiry> => {
    const response = await api.patch<{ data: Enquiry }>(`${subUrl}/reject/${id}`);
    return response.data.data;
  },

  remove: async (id: string): Promise<void> => {
    await api.delete(`${subUrl}/${id}`);
  },
};
