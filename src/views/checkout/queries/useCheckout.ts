import { useMutation } from '@tanstack/react-query'
import { placeDemoOrder } from '../api/checkoutApi'
export function useCheckout() {
  return useMutation({ mutationFn: placeDemoOrder, retry: false, gcTime: 0 })
}
