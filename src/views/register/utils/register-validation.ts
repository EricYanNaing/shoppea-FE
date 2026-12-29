import { z } from 'zod'
import { loginSchema } from '@/views/login/utils/login-validation'
export const registerSchema = loginSchema
  .extend({
    name: z.string().trim().min(3, 'invalidName'),
    confirmPassword: z.string(),
  })
  .strict()
  .refine((v) => v.password === v.confirmPassword, {
    message: 'mismatch',
    path: ['confirmPassword'],
  })
