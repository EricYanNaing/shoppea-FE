import { ArrowUpRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Slider } from '@/components/slider'
import { useCategories } from '../../queries/useHome'

import s from './ProductCategoryList.module.scss'

const featured = ['accessories', 'activewear', 'audio', 'bags']

export function ProductCategories({
  value,
  onSelect,
}: {
  value: string
  onSelect: (slug: string) => void
}) {
  const { t } = useTranslation()
  const categories = useCategories('products')
  const list = categories.data ?? []
  const ordered = [
    ...list.filter((c) => featured.includes(c.slug)),
    ...list.filter((c) => !featured.includes(c.slug)),
  ]
  return (
    <section id="categories" className={s.categories}>
      <div className="collection-heading">
        <h2>{t('shopByCategory')}</h2>
        <button onClick={() => onSelect('')}>
          {t('all')} <ArrowUpRight size={16} />
        </button>
      </div>
      {categories.isError ? (
        <button onClick={() => void categories.refetch()}>{t('retry')}</button>
      ) : (
        <Slider label={t('productCategories')}>
          {ordered.map(({ slug, name, cover }) => {
            const image = featured.includes(slug) ? '/images/campaign/' + slug + '.webp' : cover
            return (
              <button
                key={slug}
                className={s.tile}
                aria-pressed={value === slug}
                onClick={() => onSelect(slug)}
              >
                {image && (
                  <img
                    src={image}
                    loading="lazy"
                    alt=""
                    onError={(e) => {
                      e.currentTarget.hidden = true
                    }}
                  />
                )}
                <span>{name}</span>
                <ArrowUpRight size={22} />
              </button>
            )
          })}
        </Slider>
      )}
    </section>
  )
}
