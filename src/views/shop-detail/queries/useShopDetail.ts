import { useQuery } from '@tanstack/react-query'
import { useCatalogProducts } from '@/views/home/queries/useHome'
import { getCategories } from '@/views/home/api/homeApi'
import { getShopCategorySample } from '../api/shopDetailApi'
import { categoryTiles } from '../utils/shop-helper'

export function useShopInventory(storeId: string, keyword: string, category: string) {
  const inventory = useCatalogProducts({ storeId })
  const results = useCatalogProducts({
    storeId,
    keyword: keyword.trim() || undefined,
    category: category || undefined,
  })
  const total = inventory.data?.pages[0].meta.total
  const loaded = inventory.data?.pages.flatMap((page) => page.data) ?? []
  const sample = useQuery({
    queryKey: ['stores', storeId, 'category-sample'],
    queryFn: () => getShopCategorySample(storeId),
    enabled: inventory.hasNextPage,
  })
  const items = sample.data && sample.data.data.length > loaded.length ? sample.data.data : loaded
  const complete = items.length === total
  // Keep categories beyond the sample reachable without downloading every product.
  const directory = useQuery({
    queryKey: ['products', 'categories'],
    queryFn: () => getCategories('products'),
    enabled: !complete && !!total && !sample.isFetching,
  })
  const tiles = categoryTiles(items, complete)
  const extra = complete
    ? []
    : (directory.data?.filter((c) => !tiles.some((tile) => tile.slug === c.slug)) ?? [])
  return { results, total, tiles, filters: [...tiles, ...extra], inventory }
}
