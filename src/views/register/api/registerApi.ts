import { client } from '@/configs/axios'
import { mock } from '@/configs/environment'
import type { Registration } from '../types'
import type { ResponseData, User } from '@/views/login/types'
export async function registerAccount(input: Registration) {
  if (mock) return (await import('@/utils/mock-auth')).registerDemo(input).data
  const { role, ...body } = input
  if (role !== 'CUSTOMER') throw new Error('unavailable')
  return (await client.post<ResponseData<User>>('/auth/register', body)).data.data
}
