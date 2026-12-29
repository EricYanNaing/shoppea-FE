import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { ShopCard } from '@/components/shop-card'
import { Slider } from '@/components/slider'
import { useCatalogShops } from '@/views/home/queries/useHome'
import { MobileMenu } from '@/views/home/components/mobile-menu'
import { shopPath } from '@/views/shop-detail/constants/shop-detail'
import { useDirectory } from '../../queries/useDirectory'
import { DirectoryHeader } from '../../components/directory-header'
import { MerchantBanner } from '../../components/merchant-banner'
import { DirectoryStatus } from '../../components/directory-status'
import s from '../../Directory.module.scss'
import styles from './ShopsPage.module.scss'
export function ShopsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { filters, filtered, clear } = useDirectory()
  const query = useCatalogShops(filters)
  const shops = query.data?.pages.flatMap((p) => p.data) ?? []
  const total = query.data?.pages[0].meta.total
  const showcase = !filtered && shops.length > 3
  const cards = (variant: 'spotlight' | 'listing' | 'recent', start = 0, end = shops.length) =>
    shops
      .slice(start, end)
      .map((shop) => (
        <ShopCard
          key={shop.id}
          shop={shop}
          variant={variant}
          onSelect={() => navigate(shopPath(shop.slug))}
        />
      ))
  return (
    <>
      <DirectoryHeader kind="stores" total={total} />
      {showcase && (
        <section className={s.section}>
          <div className={s.heading} data-controls>
            <h2>{t('spotlight')}</h2>
          </div>
          <Slider headerControls label={t('spotlight')}>
            {shops.length >= 10 ? cards('spotlight', 4, 10) : cards('spotlight', 0, 6)}
          </Slider>
        </section>
      )}
      <section className={s.section}>
        <div className={s.heading}>
          <h2>{t('allShops')}</h2>
          {filtered && !!shops.length && <button onClick={clear}>{t('reset')}</button>}
          {total !== undefined && (
            <span>{t('showingItems', { shown: shops.length, count: total })}</span>
          )}
        </div>
        <div className={styles.grid}>{cards('listing')}</div>
        <DirectoryStatus
          stores
          query={query}
          count={shops.length}
          filtered={filtered}
          clear={clear}
        />
      </section>
      {showcase && (
        <section className={s.section}>
          <div className={s.heading} data-recent>
            <h2>{t('recentShops')}</h2>
          </div>
          <Slider label={t('recentShops')}>{cards('recent', 0, 4)}</Slider>
        </section>
      )}
      {!filtered && <MerchantBanner />}
      <MobileMenu />
    </>
  )
}
