import { client } from '@/configs/axios'
import { mock } from '@/configs/environment'
import type { HistoryPage } from '../types'
export async function getPolicyHistory(page: number): Promise<HistoryPage> {
  if (mock) return (await import('../fake-responses/history.json')).default
  return (await client.get<HistoryPage>('/policies/me', { params: { page } })).data
}
