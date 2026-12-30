import { client } from '@/configs/axios'
import { mock } from '@/configs/environment'
import type { User, ResponseData } from '@/views/login/types'
import type { Contact, Delivery } from '../types'
import { deliveryKey } from '../constants/profile'
import empty from '../fake-responses/delivery.json'

export function getDelivery(id: string): Delivery {
  const saved = sessionStorage.getItem(deliveryKey(id))
  return saved ? JSON.parse(saved) : empty.data
}
export function saveDelivery(id: string, data: Delivery) {
  sessionStorage.setItem(deliveryKey(id), JSON.stringify(data))
}
export async function fetchDelivery(id: string) {
  if (mock) return getDelivery(id)
  return (await client.get<ResponseData<Delivery>>('/users/me/delivery')).data.data
}
export async function updateContact(
  user: User,
  values: Contact & { code?: string },
  delivery: Delivery,
) {
  const { name, email, currentPassword } = values
  const changed = email !== user.email.toLowerCase()
  if (mock && name === user.name && !changed) return user
  if (mock)
    return (await import('@/utils/mock-auth')).updateDemo(user.id, name, email, currentPassword)
  const body = changed ? { name, email, currentPassword, code: values.code } : { name }
  return (await client.patch<ResponseData<User>>('/users/me', { ...body, delivery })).data.data
}
