import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useSession } from '@/views/login/queries/useLogin'
import { sessionKey } from '@/views/login/constants/login'
import type { User } from '@/views/login/types'
import type { Product, Shop } from '@/views/home/types'
import { initialVariant } from '@/views/product-detail/utils/product-helper'
import { readCart, writeCart } from '../api/cartApi'
import { cartKey } from '../constants/cart'
import { addLine, units } from '../utils/cart-helper'
import type { CartLine } from '../types'

export function useCart() {
  const { data: user } = useSession()
  const cache = useQueryClient()
  const id = user?.id
  const key = [cartKey(id ?? 'guest')]
  const { data: lines } = useQuery({
    queryKey: key,
    queryFn: () => (id ? readCart(id) : []),
    initialData: () => (id ? readCart(id) : []),
    staleTime: Infinity,
  })
  function save(change: (current: CartLine[]) => CartLine[]) {
    if (!id || cache.getQueryData<User>(sessionKey)?.id !== id) return false
    const next = change(readCart(id))
    writeCart(id, next)
    cache.setQueryData(key, next)
    return true
  }
  return { lines, count: units(lines), save }
}

export function useAddToCart() {
  const { data: user } = useSession()
  const { save } = useCart()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  return async (
    product: Product,
    store?: Shop,
    variant = initialVariant(product),
    quantity = 1,
  ) => {
    if (!user) {
      navigate('/login', {
        state: { returnTo: pathname + search, selection: { variantId: variant?.id, quantity } },
      })
      return
    }
    if (!variant || !variant.availableQuantity) {
      toast.error(t('outOfStock'))
      return
    }
    try {
      let shop = store
      if (!shop) {
        const { getProductShop, resolveStoreSlug } =
          await import('@/views/product-detail/api/productDetailApi')
        const slug = await resolveStoreSlug(product.storeId)
        if (!slug) throw new Error('failed')
        shop = (await getProductShop(slug)).data
      }
      const line = { product, shop, variant, quantity, selected: true }
      if (save((current) => addLine(current, line)))
        toast.success(t('added'), {
          action: { label: t('cart'), onClick: () => navigate('/cart') },
        })
    } catch (error) {
      const message = error instanceof Error ? error.message : ''
      toast.error(t(['stockLimit', 'differentCurrency'].includes(message) ? message : 'failed'))
    }
  }
}
