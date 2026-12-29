import { z } from 'zod'
import { loginSchema } from '@/views/login/utils/login-validation'
import { roles } from '../constants/register'
export const registerSchema = loginSchema
  .extend({
    role: z.enum(roles),
    name: z.string().trim().min(3, 'invalidName'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: 'mismatch',
    path: ['confirmPassword'],
  })
