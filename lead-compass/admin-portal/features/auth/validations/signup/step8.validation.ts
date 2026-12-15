import { z } from 'zod';

export const signupStep8Schema = z.object({
  verification_token: z.string().trim().min(1, 'Email verification expired. Verify your email again.'),
  full_name: z.string().trim().min(1, 'Admin name is required'),
  email: z.string().trim().email('A valid admin email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  tenant_name: z.string().trim().min(2, 'Workspace name must be at least 2 characters'),
  tenant_slug: z.string().trim().min(2, 'Workspace URL must be at least 2 characters'),
});
