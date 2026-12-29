import type { Product } from '@/views/home/types'
import type { ShopCategoryTile } from '../types'
export function categoryTiles(items: Product[], complete: boolean) {
  const tiles = new Map<string, ShopCategoryTile>()
  for (const product of items) {
    for (const category of product.categories) {
      const prior = tiles.get(category.slug)
      tiles.set(category.slug, {
        ...category,
        image: prior?.image || product.mainImageUrl,
        count: complete ? (prior?.count ?? 0) + 1 : undefined,
      })
    }
  }
  return Array.from(tiles.values()).sort((a, b) => (b.count ?? 0) - (a.count ?? 0))
}
export function imageFallback(event: React.SyntheticEvent<HTMLImageElement>) {
  const img = event.currentTarget
  if (img.getAttribute('src') !== '/market.svg') img.src = '/market.svg'
}
