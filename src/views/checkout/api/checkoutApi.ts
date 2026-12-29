import { mock } from '@/configs/environment'
import { getProduct } from '@/views/home/api/homeApi'
import { priceOf } from '@/views/product-detail/utils/product-helper'
import { groupByShop, subtotal } from '@/views/cart/utils/cart-helper'
import { shippingFee } from '../utils/checkout-helper'
import type { DemoOrder } from '../types'
import rates from '../fake-responses/shipping.json'

export async function placeDemoOrder(order: DemoOrder) {
  const { lines, delivery, shipping } = order
  if (!mock || !lines.length || !delivery.address || !delivery.phone) throw new Error('failed')
  await Promise.all(
    lines.map(async ({ product, shop, variant, quantity }) => {
      const { data } = await getProduct(shop.slug, product.slug)
      const current = data.variants.find((v) => v.id === variant.id)
      if (
        data.currency !== rates.currency ||
        data.id !== product.id ||
        !current?.isActive ||
        !Number.isSafeInteger(quantity) ||
        quantity < 1 ||
        quantity > current.availableQuantity ||
        priceOf(current) !== priceOf(variant)
      )
        throw new Error('cartChanged')
    }),
  )
  return {
    id: crypto.randomUUID().slice(0, 8).toUpperCase(),
    total: subtotal(lines) + shippingFee(groupByShop(lines), shipping),
    currency: rates.currency,
  }
}
