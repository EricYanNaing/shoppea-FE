import { useAddToCart } from '@/views/cart/queries/useCart'
import { useLayoutEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Slider } from '@/components/slider'
import { ProductCard } from '@/components/product-card'
import { useSession } from '@/views/login/queries/useLogin'
import { useProducts } from '@/views/home/queries/useHome'
import { useProductDetail } from '../../queries/useProductDetail'
import { ProductGallery } from '../../components/product-gallery'
import { PurchasePanel } from '../../components/purchase-panel'
import { ShopInfo } from '../../components/shop-info'
import { ProductOverview } from '../../components/product-overview'
import { initialVariant } from '../../utils/product-helper'
import type { Product, Shop, Selection } from '../../types'
import s from './ProductDetailPage.module.scss'

export function ProductDetailPage() {
  const { t } = useTranslation()
  const { product, shop, error, retry, missing } = useProductDetail()
  if (missing || error)
    return (
      <div className={s.notice} role="alert">
        <h1>{t(missing ? 'unavailableProduct' : 'failed')}</h1>
        {!missing && <button onClick={retry}>{t('retry')}</button>}
        <Link to="/">{t('back')}</Link>
      </div>
    )
  if (!product || !shop)
    return (
      <div className={s.notice}>
        <progress aria-label={t('loading')} />
      </div>
    )
  return <Detail key={product.id} product={product} shop={shop} />
}

function Detail({ product, shop }: { product: Product; shop: Shop }) {
  const { t } = useTranslation()
  const session = useSession()
  const addToCart = useAddToCart()
  const { state } = useLocation()
  const [selection, change] = useState<Selection>(() => ({
    variantId: state?.selection?.variantId ?? initialVariant(product)?.id ?? '',
    quantity: Number.isSafeInteger(state?.selection?.quantity)
      ? Math.max(1, state.selection.quantity)
      : 1,
  }))
  const variant =
    product.variants.find((v) => v.isActive && v.id === selection.variantId) ??
    initialVariant(product)
  const quantity = Math.min(selection.quantity, variant?.availableQuantity || 1)
  const related = useProducts({ storeId: shop.id, limit: 9 })
  const others = related.data?.data.filter((p) => p.id !== product.id).slice(0, 8) ?? []
  useLayoutEffect(() => {
    const title = document.title
    document.title = product.name + ' · Shoppea'
    document.documentElement.scrollTop = 0
    return () => {
      document.title = title
    }
  }, [product.name])
  const category = product.categories[0]
  return (
    <div className={s.page}>
      <div className={s.crumbs}>
        <Link to="/">{t('home')}</Link>
        <ChevronRight size={14} />
        {category && (
          <>
            <Link to={'/?category=' + category.slug + '#products'}>{category.name}</Link>
            <ChevronRight size={14} />
          </>
        )}
        <span>{product.name}</span>
      </div>
      <div className={s.hero}>
        <ProductGallery key={variant?.id} product={product} variant={variant} />
        <PurchasePanel
          product={product}
          shop={shop}
          variant={variant}
          quantity={quantity}
          change={change}
          add={() => void addToCart(product, shop, variant, quantity)}
          pending={session.isPending}
        />
      </div>
      <ShopInfo shop={shop} />
      <ProductOverview product={product} variant={variant} />
      {others.length > 0 && (
        <section className={s.related}>
          <h2>{t('moreShop', { name: shop.name })}</h2>
          <Slider label={t('moreShop', { name: shop.name })}>
            {others.map((item) => (
              <ProductCard key={item.id} product={item} shop={shop} disabled={session.isPending} />
            ))}
          </Slider>
        </section>
      )}
    </div>
  )
}
