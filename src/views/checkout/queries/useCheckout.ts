import { useMutation, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { sessionKey } from '@/views/login/constants/login'
import { checkoutKey } from '@/views/orders/constants/orders'
import { mock } from '@/configs/environment'
import { cartKey } from '@/views/cart/constants/cart'
import { useCart } from '@/views/cart/queries/useCart'
import { attemptKey } from '../constants/checkout'
import { placeOrder } from '../api/checkoutApi'
export function useCheckout() {
  const cache = useQueryClient()
  const { save } = useCart()
  return useMutation({
    mutationFn: placeOrder,
    retry: false,
    gcTime: 0,
    onSuccess: async (result, { userId, lines }) => {
      void cache.invalidateQueries({ queryKey: ['policies', userId] })
      cache.setQueryData(checkoutKey(userId, result.id), result)
      void cache.invalidateQueries({ queryKey: ['orders', userId, 'list'] })
      cache.removeQueries({ queryKey: ['checkoutDraft', userId] })
      if (!mock) {
        sessionStorage.removeItem(attemptKey(userId))
        void cache.invalidateQueries({ queryKey: [cartKey(userId)] })
        return
      }
      await save((current) =>
        current.flatMap((line) => {
          const bought = lines.find((item) => item.variant.id === line.variant.id)
          if (!bought) return [line]
          const quantity = line.quantity - bought.quantity
          return quantity > 0 ? [{ ...line, quantity }] : []
        }),
      )
    },
    onError: (error) => {
      if (isAxiosError(error) && error.response?.status === 401)
        void cache.invalidateQueries({ queryKey: sessionKey })
    },
  })
}
