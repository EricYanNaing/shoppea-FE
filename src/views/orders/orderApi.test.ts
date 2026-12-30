import { afterEach, expect, test, vi } from 'vitest'
import { client } from '@/configs/axios'
import { placeOrder } from '@/views/checkout/api/checkoutApi'
import { getProducts, getShops } from '@/views/home/api/mockCatalog'
import { getCheckout, getOrders, getOrder, getQr } from './api/orderApi'
vi.mock('@/configs/environment', () => ({ mock: false, apiBase: '/api/v1' }))
afterEach(() => {
  sessionStorage.clear()
  vi.restoreAllMocks()
})

test('live checkout submits a single request with server fields and reuses a key only for matching retries', async () => {
  const product = getProducts({}).data[0]
  const shop = getShops({ limit: 100 }).data.find((s) => s.id === product.storeId)!
  const variant = product.variants[0]
  const address = {
    street: 'Test',
    city: 'Bangkok',
    country: 'Thailand',
    region: '',
    postalCode: '',
  }
  const draft = {
    policy: { version: '1.0', language: 'en', accepted: true } as const,
    userId: 'customer',
    name: 'Customer',
    delivery: { address, phone: '0987654321' },
    notes: 'Bell',
    shipping: {},
    lines: [{ product, shop, variant, quantity: 2, selected: true }],
  }
  const post = vi
    .spyOn(client, 'post')
    .mockRejectedValueOnce(new Error('timeout'))
    .mockResolvedValue({ data: { data: { id: 'receipt' } } })
  await expect(placeOrder(draft)).rejects.toThrow('timeout')
  expect(await placeOrder(draft)).toEqual({ id: 'receipt' })
  const payload = post.mock.calls[0][1] as { idempotencyKey: string }
  expect(post.mock.calls[0]).toEqual([
    '/orders/checkout',
    {
      policy: draft.policy,
      currency: 'THB',
      idempotencyKey: expect.any(String),
      items: [{ variantId: variant.id, quantity: 2, unitPriceMinor: 189000 }],
      shipping: { [shop.id]: 'standard' },
      delivery: { ...address, phone: draft.delivery.phone, name: draft.name, notes: draft.notes },
    },
  ])
  expect(post.mock.calls[1][1]).toEqual(payload)
  await placeOrder({ ...draft, policy: { ...draft.policy, language: 'th' } })
  expect(post.mock.calls[2][1]).toMatchObject({ idempotencyKey: payload.idempotencyKey })
  await placeOrder({ ...draft, shipping: { [shop.id]: 'express' } })
  expect(post.mock.calls[3][1]).not.toMatchObject({ idempotencyKey: payload.idempotencyKey })
})
test('live receipts, paginated orders and PNG use the authenticated API client', async () => {
  const get = vi.spyOn(client, 'get').mockResolvedValue({ data: { data: { id: 'receipt' } } })
  expect((await getCheckout('customer', 'receipt')).id).toBe('receipt')
  await getOrders('customer', 2)
  await getOrder('customer', 'SP-1234567890ABCDEF')
  get.mockResolvedValueOnce({ data: new Blob(['qr'], { type: 'image/png' }) })
  expect(await getQr('SP-1234567890ABCDEF')).toMatch(/^data:image\/png;base64,/)
  expect(get.mock.calls).toEqual([
    ['/orders/checkout/receipt'],
    ['/orders', { params: { page: 2, limit: 10 } }],
    ['/orders/SP-1234567890ABCDEF'],
    ['/orders/SP-1234567890ABCDEF/qr', { responseType: 'blob' }],
  ])
})
