import { client } from '@/configs/axios'
import { mock } from '@/configs/environment'
import type { ResponseData } from '@/views/login/types'
import { pageSize as limit } from '../constants/orders'
import type { Checkout, OrderDetail, OrderList } from '../types'

async function demo(user: string) {
  return (await import('../fake-responses/orders')).purchases(user)
}
export async function getCheckout(user: string, id: string) {
  if (!/^[a-zA-Z0-9_-]+$/.test(id)) throw new Error('failed')
  if (!mock) return (await client.get<ResponseData<Checkout>>('/orders/checkout/' + id)).data.data
  const row = (await demo(user)).find((c) => c.id === id)
  if (!row) throw new Error('failed')
  return row
}
export async function getOrders(user: string, page: number): Promise<OrderList> {
  if (!mock) return (await client.get<OrderList>('/orders', { params: { page, limit } })).data
  const rows = (await demo(user)).flatMap((c) => c.orders)
  return {
    data: rows.slice((page - 1) * limit, page * limit),
    meta: { page, limit, total: rows.length, totalPages: Math.ceil(rows.length / limit) },
  }
}
export async function getOrder(user: string, id: string) {
  if (!mock)
    return (await client.get<ResponseData<OrderDetail>>('/orders/' + encodeURIComponent(id))).data
      .data
  const row = (await demo(user)).flatMap((c) => c.orders).find((o) => o.id === id)
  if (!row) throw new Error('failed')
  return row
}
export async function getQr(id: string) {
  if (mock) {
    const qr = await import('qrcode')
    return (
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(await qr.toString(id, { type: 'svg', width: 384, margin: 4 }))
    )
  }
  const { data } = await client.get<Blob>('/orders/' + encodeURIComponent(id) + '/qr', {
    responseType: 'blob',
  })
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(data)
  })
}
