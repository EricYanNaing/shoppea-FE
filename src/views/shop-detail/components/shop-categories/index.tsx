import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Slider } from '@/components/slider'
import type { ShopCategoryTile } from '../../types'
import { imageFallback } from '../../utils/shop-helper'
import s from './ShopCategories.module.scss'
export function ShopCategories({
  tiles,
  onSelect,
}: {
  tiles: ShopCategoryTile[]
  onSelect: (slug: string) => void
}) {
  const { t } = useTranslation()
  return (
    <section id="shop-categories" className={s.section}>
      <div className={s.title}>
        <h2>{t('shopByCategory')}</h2>
        <button onClick={() => onSelect('')}>
          {t('all')} <ArrowRight size={16} />
        </button>
      </div>
      <Slider label={t('shopByCategory')}>
        {tiles.map((tile) => (
          <button key={tile.slug} className={s.tile} onClick={() => onSelect(tile.slug)}>
            <img src={tile.image || '/market.svg'} alt="" onError={imageFallback} />
            {tile.count !== undefined && <span>{t('itemCount', { count: tile.count })}</span>}
            <strong>
              {tile.name}
              <ArrowRight size={19} />
            </strong>
          </button>
        ))}
      </Slider>
    </section>
  )
}
