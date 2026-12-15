import { z } from 'zod';

export const signupStep6InviteSchema = z.object({
  email: z.string().trim().email('Enter a valid teammate email'),
  role: z.enum(['ADMIN', 'MANAGER', 'SALES_REP', 'USER']),
});

export const signupStep6Schema = z.object({
  team_invites: z.array(signupStep6InviteSchema),
});
