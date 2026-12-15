export type EnquiryStatus = "PENDING" | "IN_REVIEW" | "APPROVED" | "REJECTED";
export type EnquirySource = "WEBSITE" | "REFERAL" | "SOCIAL_MEDIA" | "EVENT" | "WEBINAR" | "OTHER";
export type ProjectType = "Web_Application" | "Mobile_Application" | "Desktop_Application" | "SaaS_Platform" | "AI_ML_Application" | "Automation_System" | "IoT_Application"

export interface EnquirySummary {
  total: number;
  pending: number;
  inReview: number;
  approved: number;
  rejected: number;
  thisMonth: {
    total: number;
    approved: number;
    inReview: number;
  };
  bySource: Partial<Record<EnquirySource, number>>;
}

export interface Enquiry {
  id: string;
  company_name?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  email?: string | null;
  phone?: string;
  designation?: string;
  project_name?: string | null;
  project_type?: ProjectType;
  enquiryStatus: EnquiryStatus;
  timeline?: string;
  budget?: string;
  description?: string;
  isApproved: boolean;
  source: EnquirySource;
  created_at: string;
  updated_at?: string;
  approvedBy?: string;
  assignedTo?: string;
  tenantId?: string;
  lead_id?: string | null;
}

export interface CreateEnquiryInput {
  tenantId: string;
  company_name: string;
  first_name: string;
  last_name?: string;
  email?: string;
  phone?: string;
  designation?: string;
  project_name: string;
  project_type?: ProjectType;
  source?: EnquirySource;
  budget?: string;
  timeline?: string;
  description?: string;
}

export interface UpdateEnquiryInput extends Partial<CreateEnquiryInput> {
  status?: EnquiryStatus;
}

export interface EnquiryApprovalInput {
  status: "APPROVED" | "REJECTED";
  approvedBy?: string;
}
