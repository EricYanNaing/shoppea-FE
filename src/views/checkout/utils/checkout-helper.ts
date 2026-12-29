import rates from '../fake-responses/shipping.json'
import type { Shipping } from '../types'
import type { Group } from '@/views/cart/types'
export function shippingFee(groups: Group[], shipping: Shipping) {
  return groups.reduce((sum, group) => sum + rates[shipping[group.shop.id] ?? 'standard'], 0)
}
