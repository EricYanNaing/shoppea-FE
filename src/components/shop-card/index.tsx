import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNearView } from '@/hooks/useNearView'
import { useProducts } from '@/views/home/queries/useHome'
import type { Shop } from '@/views/home/types'
import s from './ShopCard.module.scss'

export function ShopCard({
  shop,
  onSelect,
  selected,
}: {
  shop: Shop
  onSelect: () => void
  selected: boolean
}) {
  const { t } = useTranslation()
  const { ref, near } = useNearView<HTMLButtonElement>(true)
  const previews = useProducts({ storeId: shop.id, limit: 3 }, near)
  const items = previews.data?.data ?? []
  return (
    <button ref={ref} className={s.card} onClick={onSelect} aria-pressed={selected}>
      <span className={s.banner}>
        <img
          className={s.cover}
          src={shop.bannerUrl || '/market.svg'}
          alt=""
          loading="lazy"
          onError={(e) => {
            if (e.currentTarget.getAttribute('src') !== '/market.svg')
              e.currentTarget.src = '/market.svg'
          }}
        />
        {shop.categories[0] && <span className={s.tag}>{shop.categories[0].name}</span>}
      </span>
      <span className={s.identity}>
        <span className={s.logo} aria-hidden="true">
          {shop.name[0]}
          {shop.logoUrl && (
            <img
              src={shop.logoUrl}
              loading="lazy"
              alt=""
              onError={(e) => {
                e.currentTarget.hidden = true
              }}
            />
          )}
        </span>
        {previews.data && (
          <span className={s.count}>{t('itemCount', { count: previews.data.meta.total })}</span>
        )}
      </span>
      <strong>{shop.name}</strong>
      <span className={s.description} title={shop.description ?? undefined}>
        {shop.description || shop.categories.map((c) => c.name).join(' · ')}
      </span>
      <span className={s.previews} aria-hidden="true">
        {items.map((product) => (
          <img
            key={product.id}
            loading="lazy"
            alt=""
            src={product.mainImageUrl}
            onError={(e) => {
              e.currentTarget.hidden = true
            }}
          />
        ))}
        {previews.isPending && [0, 1, 2].map((n) => <span key={n} />)}
      </span>
      <span className={s.action}>
        {t('viewShop')} <ArrowRight size={16} />
      </span>
    </button>
  )
}
