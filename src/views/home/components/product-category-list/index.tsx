import {
  Watch,
  Shirt,
  Headphones,
  Backpack,
  Camera,
  Coffee,
  Glasses,
  Lamp,
  Leaf,
  Droplets,
  Footprints,
  NotebookPen,
  LayoutGrid,
  Tag,
  type LucideIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Slider } from '@/components/slider'
import { useCategories } from '../../queries/useHome'
import s from './ProductCategoryList.module.scss'

const icons: Record<string, LucideIcon> = {
  accessories: Watch,
  activewear: Shirt,
  audio: Headphones,
  bags: Backpack,
  cameras: Camera,
  coffee: Coffee,
  eyewear: Glasses,
  lighting: Lamp,
  plants: Leaf,
  skincare: Droplets,
  sneakers: Footprints,
  stationery: NotebookPen,
}
export function ProductCategories({
  value,
  onSelect,
}: {
  value: string
  onSelect: (slug: string) => void
}) {
  const { t } = useTranslation()
  const categories = useCategories('products')
  return (
    <section id="categories" className={s.categories}>
      <h2>{t('categories')}</h2>
      {categories.isError ? (
        <button onClick={() => void categories.refetch()}>{t('retry')}</button>
      ) : (
        <Slider label={t('productCategories')} compact>
          {[{ slug: '', name: t('all') }, ...(categories.data ?? [])].map(({ name, slug }) => {
            const Icon = slug ? (icons[slug] ?? Tag) : LayoutGrid
            return (
              <button
                key={slug}
                className={s.tile}
                aria-pressed={value === slug}
                onClick={() => onSelect(slug)}
              >
                <span>
                  <Icon size={23} />
                </span>
                {name}
              </button>
            )
          })}
        </Slider>
      )}
    </section>
  )
}
