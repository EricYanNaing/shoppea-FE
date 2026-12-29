import { getProducts } from '@/views/home/api/homeApi'

// The public store record lists shop categories, not the categories of its products.
export function getShopCategorySample(storeId: string) {
  return getProducts({ storeId, limit: 100 })
}
