import { z } from 'zod';

export const signupStep7Schema = z.object({
  full_name: z.string().trim().min(1, 'Admin name is required'),
  email: z.string().trim().email('A valid admin email is required'),
  is_email_verified: z.boolean().refine(Boolean, 'Verify your email before continuing'),
  tenant_name: z.string().trim().min(2, 'Workspace name must be at least 2 characters'),
  tenant_slug: z.string().trim().min(2, 'Workspace URL must be at least 2 characters'),
  crm_goals: z.array(z.string()).min(1, 'Select at least one CRM goal'),
  departments: z.array(z.string()).min(1, 'Select at least one department'),
});
