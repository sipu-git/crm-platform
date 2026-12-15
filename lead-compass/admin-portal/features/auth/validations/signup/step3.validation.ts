import { z } from 'zod';

export const signupStep3Schema = z.object({
  tenant_name: z.string().trim().min(2, 'Workspace name must be at least 2 characters'),
  tenant_slug: z
    .string()
    .trim()
    .min(2, 'Workspace URL must be at least 2 characters')
    .max(63, 'Workspace URL must be 63 characters or fewer')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and single hyphens'),
  industry: z.string().trim().min(1, 'Select an industry'),
  company_size: z.string().trim().min(1, 'Select a company size'),
  website: z.union([z.literal(''), z.string().trim().url('Enter a valid website URL')]),
});
