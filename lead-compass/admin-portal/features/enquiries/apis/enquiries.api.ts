import { api } from "@/api/client";
import { parsePaginatedResponse, type PaginatedResponse, type PaginationParams } from "@/lib/pagination";
import type { CreateEnquiryInput, Enquiry, EnquirySummary, EnquiryStatus } from "../types/enquiry.types";
import { formatEnquiryMonth } from "../utils/enquiry-month";

const subUrl = "/enquiry";

type EnquiryApprovalResult = { id: string };
type EnquiryCreateResult = { id: string };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function summarizeRows(rows: Enquiry[]): EnquirySummary {
  const summary: EnquirySummary = { total: rows.length, pending: 0, inReview: 0, approved: 0, rejected: 0, thisMonth: { total: 0, approved: 0, inReview: 0 }, bySource: {} };
  const statusKeys: Record<EnquiryStatus, keyof EnquirySummary> = {
    PENDING: "pending",
    IN_REVIEW: "inReview",
    APPROVED: "approved",
    REJECTED: "rejected",
  };
  for (const row of rows) {
    if (row.enquiryStatus in statusKeys) summary[statusKeys[row.enquiryStatus]] += 1;
    if (row.source) summary.bySource[row.source] = (summary.bySource[row.source] ?? 0) + 1;
    if (row.created_at?.slice(0, 7) === formatEnquiryMonth()) {
      summary.thisMonth.total += 1;
      if (row.enquiryStatus === "APPROVED") summary.thisMonth.approved += 1;
      if (row.enquiryStatus === "IN_REVIEW") summary.thisMonth.inReview += 1;
    }
  }
  return summary;
}

function normalizeSummary(payload: unknown): EnquirySummary {
  if (Array.isArray(payload)) {
    return summarizeRows(payload.filter((row): row is Enquiry => isRecord(row) && typeof row.enquiryStatus === "string"));
  }

  if (!isRecord(payload)) return summarizeRows([]);

  const monthBlock = [payload.thisMonth, payload.this_month, payload.monthly, payload.monthlyStats, payload.monthly_stats, payload.monthlySummary, payload.monthly_summary, payload.currentMonth, payload.current_month]
    .find(isRecord) as Record<string, unknown> | undefined;
  const sourceBlock = [payload.bySource, payload.by_source, payload.sources, payload.sourceCounts, payload.source_counts]
    .find(isRecord) as Record<string, unknown> | undefined;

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
  const bySource: EnquirySummary["bySource"] = {};
  const sourceAliases: Record<string, keyof EnquirySummary["bySource"]> = {
    website: "WEBSITE", referal: "REFERAL", referral: "REFERAL", socialmedia: "SOCIAL_MEDIA", social: "SOCIAL_MEDIA",
    event: "EVENT", webinar: "WEBINAR", other: "OTHER",
  };
  for (const [key, source] of Object.entries(sourceAliases)) {
    const sourceValue = sourceBlock && Object.entries(sourceBlock).find(([name]) => name.toLowerCase().replace(/[^a-z0-9]/g, "") === key)?.[1];
    const count = numeric(sourceValue) ?? read([key, `${key}count`, `${key}enquiries`, `source${key}`]);
    if (count !== undefined) bySource[source] = (bySource[source] ?? 0) + count;
  }
  const readMonth = (keys: string[], monthKeys: string[]) => {
    const nested = monthBlock && Object.entries(monthBlock).find(([name]) => monthKeys.includes(name.toLowerCase().replace(/[^a-z0-9]/g, "")))?.[1];
    return numeric(nested) ?? read(keys);
  };
  const monthlyTotal = readMonth(["thismonthtotal", "totalthismonth", "monthtotal", "monthlytotal", "thismonthenquiries", "monthlyenquiries", "totalenquiriesthismonth", "enquiriesthismonth"], ["total", "enquiries", "enquirycount", "count"]);
  const monthlyApproved = readMonth(["thismonthapproved", "approvedthismonth", "monthapproved", "monthlyapproved", "totalapprovedthismonth"], ["approved", "approvedcount"]);
  const monthlyReview = readMonth(["thismonthinreview", "inreviewthismonth", "thismonthreview", "monthinreview", "monthlyinreview", "totalinreviewthismonth"], ["inreview", "review", "inreviewcount"]);
  return {
    total: total || pending + inReview + approved + rejected,
    pending, inReview, approved, rejected,
    thisMonth: { total: monthlyTotal, approved: monthlyApproved, inReview: monthlyReview },
    bySource,
  };
}

function numeric(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) return Number(value);
  return undefined;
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
    const response = await api.get<unknown>(`${subUrl}/summarize`, { params: { month: formatEnquiryMonth() } });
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
