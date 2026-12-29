import { z } from 'zod'
export const loginSchema = z.object({
  email: z.string().trim().email('invalidEmail'),
  password: z
    .string()
    .min(1, 'passwordRequired')
    .min(6, 'invalidPassword')
    .refine((v) => new TextEncoder().encode(v).length <= 72, 'passwordTooLong'),
})
