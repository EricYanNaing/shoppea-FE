import { useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useEffect } from 'react'
import { useOutletContext } from 'react-router-dom'
import type { User } from '@/views/login/types'
import { sessionKey } from '@/views/login/constants/login'
import { getCheckout, getOrders, getOrder, getQr } from '../api/orderApi'
import { checkoutKey } from '../constants/orders'

function useOrderQuery<T>(
  key: unknown[],
  fetch: () => Promise<T>,
  enabled = true,
  refetchInterval: number | false = false,
) {
  const cache = useQueryClient()
  const query = useQuery({
    queryKey: key,
    queryFn: fetch,
    enabled,
    refetchInterval,
    staleTime: 0,
    retry: false,
  })
  useEffect(() => {
    if (isAxiosError(query.error) && query.error.response?.status === 401)
      void cache.invalidateQueries({ queryKey: sessionKey })
  }, [cache, query.error])
  return query
}
export function useOrders(page: number) {
  const { id } = useOutletContext<User>()
  return useOrderQuery(['orders', id, 'list', page], () => getOrders(id, page), true, 60_000)
}
export function useConfirmation(checkout: string) {
  const { id } = useOutletContext<User>()
  return useOrderQuery(checkoutKey(id, checkout), () => getCheckout(id, checkout))
}
export function useOrder(order: string, enabled: boolean, updatedAt: string) {
  const { id } = useOutletContext<User>()
  return useOrderQuery(
    ['orders', id, 'detail', order, updatedAt],
    () => getOrder(id, order),
    enabled,
  )
}
export function useQr(order: string) {
  const { id } = useOutletContext<User>()
  return useOrderQuery(['orders', id, 'qr', order], () => getQr(order))
}
