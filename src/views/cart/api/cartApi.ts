import empty from '../fake-responses/cart.json'
import { cartKey } from '../constants/cart'
import type { CartLine } from '../types'
export function readCart(id: string): CartLine[] {
  const json = sessionStorage.getItem(cartKey(id))
  return json ? JSON.parse(json) : empty.data
}
export function writeCart(id: string, lines: CartLine[]) {
  sessionStorage.setItem(cartKey(id), JSON.stringify(lines))
}

import { client } from '@/configs/axios'
import { mock } from '@/configs/environment'
import type { ResponseData } from '@/views/login/types'
export type CartSnapshot = { version: number; lines: CartLine[] }
export async function fetchCart(id: string): Promise<CartSnapshot> {
  if (mock) return { version: 0, lines: readCart(id) }
  return (await client.get<ResponseData<CartSnapshot>>('/cart')).data.data
}
export async function persistCart(
  id: string,
  version: number,
  lines: CartLine[],
): Promise<CartSnapshot> {
  if (mock) {
    writeCart(id, lines)
    return { version: version + 1, lines }
  }
  const items = lines.map(({ variant, quantity, selected }) => ({
    variantId: variant.id,
    quantity,
    selected,
  }))
  return (await client.put<ResponseData<CartSnapshot>>('/cart', { version, items })).data.data
}
