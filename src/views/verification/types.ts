import type { paths } from './constants/verification'
export type Purpose = keyof typeof paths
export type CodeRequest = {
  purpose: Purpose
  email: string
  language: string
  currentPassword?: string
}
export type ResetInput = { email: string; password: string; confirmPassword: string; code: string }
