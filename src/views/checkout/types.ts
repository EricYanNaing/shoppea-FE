import type { methods } from './constants/checkout'
import type { CartLine } from '@/views/cart/types'
import type { Delivery } from '@/views/profile/types'
export type Shipping = Record<string, (typeof methods)[number]>
export type DemoOrder = {
  lines: CartLine[]
  delivery: Delivery
  shipping: Shipping
  notes: string
  email: string
  name: string
}
