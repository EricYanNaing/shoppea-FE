import type { Credentials } from '@/views/login/types'
export type Registration = Credentials & {
  name: string
  confirmPassword: string
  role: 'CUSTOMER' | 'MERCHANT'
}
