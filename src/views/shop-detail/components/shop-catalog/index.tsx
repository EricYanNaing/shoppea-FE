import { useState } from 'react'
import { Search, X, CircleCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { Slider } from '@/components/slider'
import { ProductCard } from '@/components/product-card'
import { PageBoundary } from '@/views/home/components/PageBoundary'
import { MobileMenu } from '@/views/home/components/mobile-menu'
import { useSession } from '@/views/login/queries/useLogin'
import type { Shop } from '@/views/home/types'
import { useShopInventory } from '../../queries/useShopDetail'
import { ShopProfile } from '../shop-profile'
import { ShopCategories } from '../shop-categories'
import s from './ShopCatalog.module.scss'

export function ShopCatalog({ shop }: { shop: Shop }) {
  const [section, setSection] = useState('home')
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const keyword = params.get('keyword') ?? ''
  const category = params.get('category') ?? ''
  const { results, total, tiles, filters, inventory } = useShopInventory(shop.id, keyword, category)
  const items = results.data?.pages.flatMap((p) => p.data) ?? []
  const matches = results.data?.pages[0].meta.total
  const filtered = !!(category || keyword)
  const useful = tiles.filter((tile) => tile.count !== total)
  const session = useSession()
  function filter(term: string, slug: string) {
    setParams(
      { ...(term && { keyword: term }), ...(slug && { category: slug }) },
      { replace: true },
    )
  }
  function jump(id: string) {
    setSection(id)
    document.getElementById(id)?.scrollIntoView?.()
  }
  function browse(slug = '') {
    filter('', slug)
    jump('shop-products')
  }
  const search = t('storeSearch', { name: shop.name })
  return (
    <>
      <ShopProfile shop={shop} onBrowse={() => browse()} />
      <div className={s.tabs}>
        <button
          aria-current={section === 'home' ? 'location' : undefined}
          onClick={() => {
            filter('', '')
            jump('home')
          }}
        >
          {t('storeHome')}
        </button>
        <button
          aria-current={section === 'shop-products' ? 'location' : undefined}
          onClick={() => browse()}
        >
          {t('results')} {total !== undefined && '(' + total + ')'}
        </button>
        {!!useful.length && (
          <button
            aria-current={section === 'shop-categories' ? 'location' : undefined}
            onClick={() => jump('shop-categories')}
          >
            {t('categories')}
          </button>
        )}
      </div>
      {!!useful.length && <ShopCategories tiles={useful} onSelect={browse} />}
      <section id="shop-products" className={s.catalog}>
        <div className={s.panel}>
          <div className={s.search}>
            <Search size={19} />
            <input
              type="search"
              aria-label={search}
              placeholder={search}
              value={keyword}
              maxLength={191}
              onChange={(e) => filter(e.target.value, category)}
            />
            {keyword && (
              <button aria-label={t('clear')} onClick={() => filter('', category)}>
                <X size={16} />
              </button>
            )}
          </div>
          <Slider label={t('productCategories')} compact>
            <button className={s.chip} aria-pressed={!category} onClick={() => filter(keyword, '')}>
              {t('all')} {total !== undefined && '(' + total + ')'}
            </button>
            {filters.map((c) => (
              <button
                className={s.chip}
                key={c.slug}
                aria-pressed={category === c.slug}
                onClick={() => filter(keyword, c.slug)}
              >
                {c.name} {'count' in c && c.count != null && '(' + c.count + ')'}
              </button>
            ))}
          </Slider>
          <div className={s.status}>
            <h2>
              {t('results')} {matches}
            </h2>
            {filtered && (
              <button onClick={() => filter('', '')}>
                <X size={14} />
                {t('reset')}
              </button>
            )}
            {matches !== undefined && (
              <span role="status">
                {t('showingItems', { shown: items.length, count: matches })}
              </span>
            )}
          </div>
        </div>
        {results.isPending && <progress aria-label={t('loading')} />}
        {results.isError && !results.isFetchNextPageError && (
          <p role="alert">
            {t('failed')}{' '}
            <button
              onClick={() => {
                void results.refetch()
                if (inventory.isError && filtered) void inventory.refetch()
              }}
            >
              {t('retry')}
            </button>
          </p>
        )}
        {matches === 0 && <p>{t(filtered ? 'noProducts' : 'empty')}</p>}
        <div className={s.grid}>
          {items.map((product) => (
            <ProductCard
              storefront
              key={product.id}
              product={product}
              shop={shop}
              disabled={session.isPending}
            />
          ))}
        </div>
        <PageBoundary key={items.length} query={results} />
        {results.isSuccess && !results.hasNextPage && items.length > 0 && (
          <p className={s.end}>
            <CircleCheck size={17} />
            {t(filtered ? 'allMatches' : 'allProducts', { count: items.length })}
          </p>
        )}
      </section>
      <MobileMenu />
    </>
  )
}
