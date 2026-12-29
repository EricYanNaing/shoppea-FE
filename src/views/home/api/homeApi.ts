import { client } from '@/configs/axios'
import { mock } from '@/configs/environment'
import type { ResponseData } from '@/views/login/types'
import type { Category } from '../types'
import type { categoryKinds } from '../constants/home'
export async function getCategories(kind: (typeof categoryKinds)[number]): Promise<Category[]> {
  if (mock) return (await import('../fake-responses/categories.json')).default.data
  return (await client.get<ResponseData<Category[]>>('/' + kind + '/categories')).data.data
}
