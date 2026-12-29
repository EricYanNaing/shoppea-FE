import { useQuery } from '@tanstack/react-query'
import { getProductDetail, getProductShop, resolveStoreSlug } from '../api/productDetailApi'
import { useParams } from 'react-router-dom'
import { isAxiosError } from 'axios'

export function useProductDetail() {
  const { storeSlug, storeId, productSlug = '' } = useParams()
  const lookup = useQuery({
    queryKey: ['stores', 'slug', storeId],
    queryFn: () => resolveStoreSlug(storeId!),
    enabled: !!storeId,
  })
  const slug = storeSlug || lookup.data || ''
  const product = useQuery({
    queryKey: ['products', 'detail', slug, productSlug],
    queryFn: () => getProductDetail(slug, productSlug),
    enabled: !!slug,
    retry: false,
  })
  const shop = useQuery({
    queryKey: ['stores', 'detail', slug],
    queryFn: () => getProductShop(slug),
    enabled: !!slug,
    retry: false,
  })
  const error = lookup.error || product.error || shop.error
  const missing =
    lookup.data === null ||
    (isAxiosError(error) && [400, 404].includes(error.response?.status ?? 0))
  function retry() {
    if (lookup.error) void lookup.refetch()
    if (product.error) void product.refetch()
    if (shop.error) void shop.refetch()
  }
  return { product: product.data?.data, shop: shop.data?.data, missing, error, retry }
}
