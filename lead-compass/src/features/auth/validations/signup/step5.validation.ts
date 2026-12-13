import { z } from 'zod';

export const signupStep5Schema = z.object({
  departments: z
    .array(z.string().trim().min(1, 'Department names cannot be empty'))
    .min(1, 'Select or add at least one department'),
});
