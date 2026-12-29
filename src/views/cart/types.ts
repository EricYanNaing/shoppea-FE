import type { Product, ProductVariant, Shop } from '@/views/home/types'
export type CartLine = {
  product: Product
  shop: Shop
  variant: ProductVariant
  quantity: number
  selected: boolean
}
export type Group = { shop: Shop; items: CartLine[] }
