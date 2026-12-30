import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { User } from '@/views/login/types'
import { sessionKey } from '@/views/login/constants/login'
import { mock } from '@/configs/environment'
import { fetchDelivery, getDelivery, saveDelivery, updateContact } from '../api/profileApi'
import { deliveryKey } from '../constants/profile'
import { deliveryFrom } from '../utils/profile-helper'
import type { ProfileValues } from '../types'
export function useDelivery(id: string) {
  return useQuery({
    queryKey: [deliveryKey(id)],
    queryFn: () => fetchDelivery(id),
    initialData: () => (mock ? getDelivery(id) : undefined),
  })
}
export function useProfile(user: User) {
  const cache = useQueryClient()
  return useMutation({
    gcTime: 0,
    mutationFn: async (values: ProfileValues & { code?: string }) => {
      const delivery = deliveryFrom(values)
      const updated = await updateContact(user, values, delivery)
      if (mock) saveDelivery(user.id, delivery)
      return { delivery, updated, reauth: values.email !== user.email.toLowerCase() }
    },
    onSuccess: async ({ delivery, updated, reauth }) => {
      await cache.cancelQueries({ queryKey: sessionKey })
      cache.setQueryData([deliveryKey(user.id)], delivery)
      cache.setQueryData(sessionKey, reauth ? null : updated)
    },
  })
}
