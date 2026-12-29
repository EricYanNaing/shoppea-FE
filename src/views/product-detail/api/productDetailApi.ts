import { getShops } from '@/views/home/api/homeApi'
export { getProduct as getProductDetail, getShop as getProductShop } from '@/views/home/api/homeApi'

// A public product has a storeId but no store slug. Only scan further pages
// when opening a card outside the directory already available on Home.
export async function resolveStoreSlug(storeId: string) {
  let page = 1
  while (true) {
    const result = await getShops({ page, limit: 100 })
    const match = result.data.find((shop) => shop.id === storeId)
    if (match) return match.slug
    if (page >= result.meta.totalPages) return null
    page++
  }
}
