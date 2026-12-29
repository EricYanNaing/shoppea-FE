import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { getCategories, getProduct, getProducts, getShop, getShops } from '../api/homeApi'
import type { CategoryKind, ProductListParams, ShopListParams } from '../types'

export function useCategories(kind: CategoryKind) {
  return useQuery({ queryKey: [kind, 'categories'], queryFn: () => getCategories(kind) })
}
export function useShops(params: ShopListParams = {}) {
  return useQuery({ queryKey: ['stores', 'list', params], queryFn: () => getShops(params) })
}
function productList(params: ProductListParams) {
  return { queryKey: ['products', 'list', params], queryFn: () => getProducts(params) }
}
export function useProducts(params: ProductListParams = {}, enabled = true) {
  return useQuery({ ...productList(params), enabled })
}
export function useNewArrivals() {
  return useQuery({ ...productList({ limit: 6 }), select: (response) => response.data })
}
export function useShop(storeSlug: string) {
  return useQuery({
    queryKey: ['stores', 'detail', storeSlug],
    queryFn: () => getShop(storeSlug),
    enabled: !!storeSlug,
  })
}
export function useCatalogProducts(
  params: Omit<ProductListParams, 'page' | 'limit'>,
  enabled = true,
) {
  return useInfiniteQuery({
    queryKey: ['products', 'feed', params],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => getProducts({ ...params, page: pageParam, limit: 12 }),
    getNextPageParam: nextPage,
    enabled,
  })
}
export function useCatalogShops(params: Omit<ShopListParams, 'page' | 'limit'>) {
  return useInfiniteQuery({
    queryKey: ['stores', 'feed', params],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => getShops({ ...params, page: pageParam, limit: 12 }),
    getNextPageParam: nextPage,
  })
}
function nextPage({ meta }: { meta: { page: number; totalPages: number } }) {
  return meta.page < meta.totalPages ? meta.page + 1 : undefined
}

export function useProduct(storeSlug: string, productSlug: string) {
  return useQuery({
    queryKey: ['products', 'detail', storeSlug, productSlug],
    queryFn: () => getProduct(storeSlug, productSlug),
    enabled: !!storeSlug && !!productSlug,
  })
}
