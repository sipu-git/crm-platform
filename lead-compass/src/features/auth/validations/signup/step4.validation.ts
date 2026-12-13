import { z } from 'zod';

export const signupStep4Schema = z.object({
  crm_goals: z.array(z.string().trim().min(1)).min(1, 'Select at least one CRM goal'),
});
