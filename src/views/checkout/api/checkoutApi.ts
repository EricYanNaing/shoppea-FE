import { attemptKey } from '../constants/checkout'
import { client } from '@/configs/axios'
import { mock } from '@/configs/environment'
import { priceOf } from '@/views/product-detail/utils/product-helper'
import type { Checkout } from '@/views/orders/types'
import type { ResponseData } from '@/views/login/types'
import type { CheckoutDraft } from '../types'

export function checkoutBody({ lines, delivery, shipping, notes, name, policy }: CheckoutDraft) {
  if (!lines.length || !delivery.address || !delivery.phone) throw new Error('failed')
  return {
    policy,
    currency: lines[0].product.currency,
    items: lines.map(({ variant, quantity }) => ({
      variantId: variant.id,
      quantity,
      unitPriceMinor: priceOf(variant),
    })),
    shipping: Object.fromEntries(
      lines.map(({ shop }) => [shop.id, shipping[shop.id] ?? 'standard']),
    ),
    delivery: { name, phone: delivery.phone, ...delivery.address, notes },
  }
}

export function readAttempt(
  userId: string,
): { body: ReturnType<typeof checkoutBody>; idempotencyKey: string } | null {
  return JSON.parse(sessionStorage.getItem(attemptKey(userId)) ?? 'null')
}

export async function placeOrder(draft: CheckoutDraft) {
  const body = checkoutBody(draft)
  if (mock) return (await import('@/views/orders/fake-responses/orders')).submitDemo(draft, body)
  // Keep a failed or interrupted attempt replayable even after a reload.
  const previous = readAttempt(draft.userId)
  const idempotencyKey =
    previous &&
    JSON.stringify({ ...previous.body, policy: undefined }) ===
      JSON.stringify({ ...body, policy: undefined })
      ? previous.idempotencyKey
      : crypto.randomUUID()
  sessionStorage.setItem(attemptKey(draft.userId), JSON.stringify({ body, idempotencyKey }))
  const { data } = await client.post<ResponseData<Checkout>>('/orders/checkout', {
    ...body,
    idempotencyKey,
  })
  return data.data
}
