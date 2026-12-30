import { client } from '@/configs/axios'
import { mock } from '@/configs/environment'
import type {
  CatalogResponse,
  Category,
  CategoryKind,
  PageResponse,
  Product,
  ProductListParams,
  Shop,
  ShopListParams,
} from '../types'

async function catalog() {
  const [api] = await Promise.all([
    import('./mockCatalog'),
    new Promise((resolve) => setTimeout(resolve, 120)),
  ])
  return api
}

export async function getProducts(params: ProductListParams = {}): Promise<PageResponse<Product>> {
  if (mock) return (await catalog()).getProducts(params)
  return (await client.get<PageResponse<Product>>('/products', { params })).data
}
export async function getShops(params: ShopListParams = {}): Promise<PageResponse<Shop>> {
  if (mock) return (await catalog()).getShops(params)
  return (await client.get<PageResponse<Shop>>('/stores', { params })).data
}
export async function getCategoryList(kind: CategoryKind): Promise<CatalogResponse<Category[]>> {
  if (mock) return (await catalog()).getCategoryList(kind)
  return (await client.get<CatalogResponse<Category[]>>('/' + kind + '/categories')).data
}
export async function getCategories(kind: CategoryKind) {
  const categories = (await getCategoryList(kind)).data
  const covers =
    mock && kind === 'products' ? (await import('./mockCatalog')).categoryCovers : undefined
  return categories.map((category) => ({
    ...category,
    cover: category.cover ?? covers?.get(category.slug),
  }))
}
export async function getShop(storeSlug: string): Promise<CatalogResponse<Shop>> {
  if (mock) return (await catalog()).getShop(storeSlug)
  return (await client.get<CatalogResponse<Shop>>('/stores/' + encodeURIComponent(storeSlug))).data
}
export async function getProduct(
  storeSlug: string,
  productSlug: string,
): Promise<CatalogResponse<Product>> {
  if (mock) return (await catalog()).getProduct(storeSlug, productSlug)
  const path =
    '/products/store/' + encodeURIComponent(storeSlug) + '/' + encodeURIComponent(productSlug)
  return (await client.get<CatalogResponse<Product>>(path)).data
}
export async function getNewArrivals() {
  return (await getProducts({ limit: 6 })).data
}
