import type { PolicyInput } from '@/views/policies/types'
import type { methods } from './constants/checkout'
import type { CartLine } from '@/views/cart/types'
import type { Delivery } from '@/views/profile/types'
export type Shipping = Record<string, (typeof methods)[number]>
export type CheckoutDraft = {
  policy: PolicyInput
  lines: CartLine[]
  delivery: Delivery
  shipping: Shipping
  notes: string
  userId: string
  name: string
}
