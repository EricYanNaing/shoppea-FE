import type { AccountPolicy } from '@/views/policies/types'
import { client } from '@/configs/axios'
import { mock } from '@/configs/environment'
import type { Registration } from '../types'
import type { ResponseData, User } from '@/views/login/types'
export async function registerAccount(
  input: Registration & { policy: AccountPolicy; code: string },
) {
  if (mock) return (await import('@/utils/mock-auth')).registerDemo(input).data
  const { name, email, password, confirmPassword, policy, code } = input
  const body = { name, email, password, confirmPassword, policy, code }
  return (await client.post<ResponseData<User>>('/auth/register', body)).data.data
}
