import { z } from 'zod';

/**
 * @summary
 * Zod schema for validating the login request body.
 */
export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address.').max(255),
  password: z.string().min(1, 'Password is required.'),
  rememberMe: z.boolean().optional().default(false),
});
