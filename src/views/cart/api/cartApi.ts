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
