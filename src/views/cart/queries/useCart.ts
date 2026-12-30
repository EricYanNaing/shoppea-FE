import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useSession } from '@/views/login/queries/useLogin'
import { sessionKey } from '@/views/login/constants/login'
import type { User } from '@/views/login/types'
import type { Product, Shop } from '@/views/home/types'
import { initialVariant } from '@/views/product-detail/utils/product-helper'
import { mock } from '@/configs/environment'
import { useMutation, useIsMutating } from '@tanstack/react-query'
import { fetchCart, persistCart, readCart, type CartSnapshot } from '../api/cartApi'
import { cartKey } from '../constants/cart'
import { addLine, units } from '../utils/cart-helper'
import type { CartLine } from '../types'

export function useCart() {
  const { data: user } = useSession()
  const cache = useQueryClient()
  const id = user?.id
  const key = [cartKey(id ?? 'guest')]
  const options = {
    queryKey: key,
    queryFn: () => fetchCart(id!),
    staleTime: mock ? Infinity : 30000,
  }
  const cart = useQuery({
    ...options,
    enabled: !!id,
    initialData: () => (mock && id ? { version: 0, lines: readCart(id) } : undefined),
  })
  const lines = cart.data?.lines ?? []
  const mutationKey = ['saveCart', id]
  const busy = useIsMutating({ mutationKey }) > 0
  const mutation = useMutation({
    mutationKey,
    scope: { id: key[0] },
    mutationFn: async (change: (current: CartLine[]) => CartLine[]) => {
      if (!id || cache.getQueryData<User>(sessionKey)?.id !== id) return false
      const current = await cache.fetchQuery(options)
      const next = change(current.lines)
      await cache.cancelQueries({ queryKey: key })
      const result = await persistCart(id, current.version, next)
      cache.setQueryData<CartSnapshot>(key, result)
      return true
    },
    onError: () => {
      void cache.invalidateQueries({ queryKey: key })
    },
  })
  return {
    lines,
    count: units(lines),
    save: mutation.mutateAsync,
    busy,
    loading: cart.isLoading,
    error: cart.isError,
    retry: cart.refetch,
  }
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
      if (await save((current) => addLine(current, line)))
        toast.success(t('added'), {
          action: { label: t('cart'), onClick: () => navigate('/cart') },
        })
    } catch (error) {
      const message = error instanceof Error ? error.message : ''
      toast.error(t(['stockLimit', 'differentCurrency'].includes(message) ? message : 'failed'))
    }
  }
}
