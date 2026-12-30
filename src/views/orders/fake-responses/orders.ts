import { getProduct } from '@/views/home/api/homeApi'
import { priceOf } from '@/views/product-detail/utils/product-helper'
import { groupByShop, subtotal } from '@/views/cart/utils/cart-helper'
import type { CheckoutDraft } from '@/views/checkout/types'
import type { checkoutBody } from '@/views/checkout/api/checkoutApi'
import rates from '@/views/checkout/fake-responses/shipping.json'
import type { Checkout, OrderDetail } from '../types'

const storageKey = (user: string) => 'shoppea.demo.orders.' + user
export function purchases(user: string): Checkout[] {
  const rows: Checkout[] = JSON.parse(sessionStorage.getItem(storageKey(user)) ?? '[]')
  for (const row of rows)
    for (const order of row.orders)
      if (order.status === 'PENDING' && Date.parse(order.expiresAt) <= Date.now()) {
        order.history ??= [
          { status: 'PENDING', paymentStatus: 'UNPAID', createdAt: order.createdAt },
        ]
        order.history.push({
          status: 'EXPIRED',
          paymentStatus: order.paymentStatus,
          createdAt: order.expiresAt,
        })
        order.status = 'EXPIRED'
        order.updatedAt = order.expiresAt
      }
  return rows
}
export async function submitDemo(
  { lines, userId }: CheckoutDraft,
  body: ReturnType<typeof checkoutBody>,
) {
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
  const createdAt = new Date().toISOString()
  const orders = groupByShop(lines).map(({ shop, items }): OrderDetail => {
    const method = body.shipping[shop.id]
    const shippingMinor = rates[method]
    const subtotalMinor = subtotal(items)
    return {
      id:
        'SP-' +
        Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) =>
          b.toString(16).padStart(2, '0'),
        )
          .join('')
          .toUpperCase(),
      createdAt,
      updatedAt: createdAt,
      history: [{ status: 'PENDING', paymentStatus: 'UNPAID', createdAt }],
      expiresAt: new Date(Date.now() + 86400000).toISOString(),
      storeId: shop.id,
      storeName: shop.name,
      store: {contacts: shop.contacts ?? []},
      status: 'PENDING',
      paymentStatus: 'UNPAID',
      currency: body.currency,
      subtotalMinor,
      shippingMinor,
      totalMinor: subtotalMinor + shippingMinor,
      shippingMethod: method === 'express' ? 'EXPRESS' : 'STANDARD',
      address: body.delivery,
      items: items.map(({ product, variant, quantity }) => ({
        variantId: variant.id,
        productName: product.name,
        variantLabel: variant.label,
        imageUrl: variant.imageUrl || product.mainImageUrl,
        quantity,
        unitPriceMinor: priceOf(variant),
      })),
    }
  })
  const checkout = {
    id: crypto.randomUUID(),
    createdAt,
    currency: body.currency,
    totalMinor: orders.reduce((sum, o) => sum + o.totalMinor, 0),
    orders,
  }
  sessionStorage.setItem(storageKey(userId), JSON.stringify([checkout, ...purchases(userId)]))
  return checkout
}
