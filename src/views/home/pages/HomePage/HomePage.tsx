import { HeroSlider } from '../../components/hero-slider'
import { shopPath } from '@/views/shop-detail/constants/shop-detail'
import { useEffect } from 'react'
import { PageBoundary } from '../../components/PageBoundary'
import { ArrowUpRight, CircleCheck, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom'
import { useSession } from '@/views/login/queries/useLogin'
import { useCatalogProducts, useShops, useCategories, useShop } from '../../queries/useHome'
import { ProductCard } from '@/components/product-card'
import { ProductCategories } from '../../components/product-category-list'
import { ShopSlider } from '../../components/shop-slider'
import { MobileMenu } from '../../components/mobile-menu'
import { findCategory } from '../../utils/home-helper'
import s from './HomePage.module.scss'

export function HomePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const session = useSession()
  const [params, setParams] = useSearchParams()
  const keyword = params.get('q')?.trim() || undefined
  const category = params.get('category') || ''
  const storeCategory = params.get('storeCategory') || ''
  const slug = params.get('shop') || ''
  const shop = useShop(slug)
  const categories = useCategories('products')
  const awaitingShop = Boolean(slug && !shop.data)
  const products = useCatalogProducts(
    { keyword, category: category || undefined, storeId: shop.data?.data.id },
    !awaitingShop,
  )
  const directory = useShops({ limit: 100 })
  const stores = new Map(directory.data?.data.map((store) => [store.id, store] as const))
  if (shop.data) stores.set(shop.data.data.id, shop.data.data)
  const items = products.data?.pages.flatMap((p) => p.data) ?? []
  const { hash } = useLocation()
  const ready = !products.isPending && !awaitingShop
  useEffect(() => {
    if (ready && hash) document.getElementById(hash.slice(1))?.scrollIntoView?.()
  }, [hash, ready])
  function update(changes: Record<string, string>, toProducts = false) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    setParams(next)
    if (toProducts)
      requestAnimationFrame(() => document.getElementById('products')?.scrollIntoView?.())
  }
  const filters = {
    q: keyword,
    category: findCategory(categories.data ?? [], category)?.name || category,
    shop: shop.data?.data.name || slug,
  }
  const complete =
    !awaitingShop &&
    !shop.isError &&
    products.isSuccess &&
    !products.hasNextPage &&
    items.length > 0
  const filtered = !!(category || slug || keyword)
  return (
    <>
      <div className={s.home}>
        {!keyword && <HeroSlider />}
        <ProductCategories
          value={category}
          onSelect={(value) => update({ category: value }, true)}
        />
        <ShopSlider
          keyword={keyword}
          category={storeCategory}
          selected={slug}
          onCategory={(value) => update({ storeCategory: value, shop: '' })}
          onShop={(value) => navigate(shopPath(value))}
          onReset={() => update({ storeCategory: '', q: '', shop: '' })}
        />
        <section id="products" className={s.catalog}>
          <div className="collection-heading">
            <h2 aria-live="polite">
              {t(filtered ? 'results' : 'products')}{' '}
              <span>{!awaitingShop && products.data?.pages[0].meta.total}</span>
            </h2>
            <Link to="/products">
              {t('seeEverything')}
              <ArrowUpRight size={16} />
            </Link>
          </div>
          {filtered && (
            <div className={s.filters}>
              {Object.entries(filters).map(
                ([key, value]) =>
                  value && (
                    <button
                      key={key}
                      aria-label={t('remove') + ' · ' + value}
                      onClick={() => update({ [key]: '' }, true)}
                    >
                      {value}
                      <X size={16} />
                    </button>
                  ),
              )}
            </div>
          )}
          {shop.isError || products.isLoadingError ? (
            <p role="alert">
              {t('failed')}{' '}
              <button
                onClick={() => (shop.isError ? void shop.refetch() : void products.refetch())}
              >
                {t('retry')}
              </button>
            </p>
          ) : awaitingShop || products.isPending ? (
            <div className={s.pending}>
              <progress />
            </div>
          ) : !items.length ? (
            <p role="status">
              {t('noProducts')}{' '}
              <button onClick={() => update({ shop: '', q: '', category: '' }, true)}>
                {t('reset')}
              </button>
            </p>
          ) : (
            <div className={s.grid}>
              {items.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  shop={stores.get(product.storeId)}
                  disabled={session.isPending}
                />
              ))}
            </div>
          )}
          {complete && (
            <p role="status" className={s.end}>
              <span>
                <CircleCheck size={18} aria-hidden="true" />
                {t(filtered ? 'allMatches' : 'allProducts', { count: items.length })}
              </span>
            </p>
          )}
          {!awaitingShop && products.hasNextPage && (
            <div className={s.more}>
              <PageBoundary key={items.length} query={products} />
            </div>
          )}
        </section>
      </div>
      <MobileMenu />
    </>
  )
}
