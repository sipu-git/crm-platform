import { z } from 'zod';

export const signupStep2Schema = z.object({
  email: z.string().trim().email('A valid email is required for verification'),
  otp: z.string().regex(/^\d{6}$/, 'Enter the 6-digit verification code'),
});
