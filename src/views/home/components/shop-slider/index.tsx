import { PageBoundary } from '../PageBoundary'
import { useTranslation } from 'react-i18next'
import { Slider } from '@/components/slider'
import { ShopCard } from '@/components/shop-card'
import { ShopCategories } from '../shop-category-list'
import { useCatalogShops } from '../../queries/useHome'
import s from './ShopSlider.module.scss'
type Props = {
  keyword?: string
  category: string
  selected: string
  onCategory: (value: string) => void
  onShop: (slug: string) => void
  onReset: () => void
}
export function ShopSlider({ keyword, category, selected, onCategory, onShop, onReset }: Props) {
  const { t } = useTranslation()
  const shops = useCatalogShops({ keyword, category: category || undefined })
  const data = shops.data?.pages.flatMap((p) => p.data) ?? []
  return (
    <section id="shops" className={s.section}>
      <h2>
        {t('exploreShops')} <span>{shops.data?.pages[0].meta.total}</span>
      </h2>
      <ShopCategories value={category} onSelect={onCategory} />
      {shops.isPending ? (
        <div className={s.loading}>
          <progress />
        </div>
      ) : shops.isLoadingError ? (
        <p role="alert">
          {t('failed')} <button onClick={() => void shops.refetch()}>{t('retry')}</button>
        </p>
      ) : !data.length ? (
        <p role="status">
          {t('noShops')} <button onClick={onReset}>{t('reset')}</button>
        </p>
      ) : (
        <Slider key={JSON.stringify([keyword, category])} label={t('shops')}>
          {data.map((shop) => (
            <ShopCard
              key={shop.id}
              shop={shop}
              selected={selected === shop.slug}
              onSelect={() => onShop(shop.slug)}
            />
          ))}
          <PageBoundary key={data.length} horizontal query={shops} />
        </Slider>
      )}
    </section>
  )
}
