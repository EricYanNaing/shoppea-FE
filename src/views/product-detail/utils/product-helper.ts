import type { Product, ProductVariant } from '../types'
export function productPath(product: Product, storeSlug?: string) {
  const store = storeSlug
    ? encodeURIComponent(storeSlug)
    : 'store-id/' + encodeURIComponent(product.storeId)
  return '/products/' + store + '/' + encodeURIComponent(product.slug)
}
export function priceOf(variant: ProductVariant) {
  return variant.isOnSale && variant.salePriceMinor !== null
    ? variant.salePriceMinor
    : variant.regularPriceMinor
}
export function initialVariant(product: Product) {
  const active = product.variants.filter((v) => v.isActive)
  return (
    active.filter((v) => v.availableQuantity > 0).sort((a, b) => priceOf(a) - priceOf(b))[0] ??
    active[0]
  )
}
export function formatPrice(language: string, currency: string) {
  const formatter = new Intl.NumberFormat(language, {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
  })
  const divisor = 10 ** (formatter.resolvedOptions().maximumFractionDigits ?? 2)
  return (minor: number) => formatter.format(minor / divisor)
}
