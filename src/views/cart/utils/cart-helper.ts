import { priceOf } from '@/views/product-detail/utils/product-helper'
import type { CartLine, Group } from '../types'
export function addLine(lines: CartLine[], line: CartLine) {
  if (lines.some((other) => other.product.currency !== line.product.currency))
    throw new Error('differentCurrency')
  const existing = lines.find((item) => item.variant.id === line.variant.id)
  const quantity = (existing?.quantity ?? 0) + line.quantity
  if (
    !line.variant.isActive ||
    !Number.isSafeInteger(quantity) ||
    quantity < 1 ||
    quantity > line.variant.availableQuantity
  )
    throw new Error('stockLimit')
  return existing
    ? lines.map((item) => (item === existing ? { ...line, quantity } : item))
    : [...lines, line]
}
export const subtotal = (items: CartLine[]) =>
  items.reduce((sum, item) => sum + item.quantity * priceOf(item.variant), 0)
export const units = (items: CartLine[]) => items.reduce((sum, item) => sum + item.quantity, 0)
export function groupByShop(items: CartLine[]) {
  const groups = new Map<string, Group>()
  for (const item of items) {
    const group = groups.get(item.shop.id) ?? { shop: item.shop, items: [] }
    group.items.push(item)
    groups.set(item.shop.id, group)
  }
  return Array.from(groups.values())
}
