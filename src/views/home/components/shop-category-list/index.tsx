import { useTranslation } from 'react-i18next'
import { Slider } from '@/components/slider'
import { useCategories } from '../../queries/useHome'
import s from './ShopCategoryList.module.scss'
export function ShopCategories({
  value,
  onSelect,
}: {
  value: string
  onSelect: (slug: string) => void
}) {
  const { t } = useTranslation()
  const categories = useCategories('stores')
  if (categories.isError)
    return <button onClick={() => void categories.refetch()}>{t('retry')}</button>
  return (
    <Slider compact label={t('shopCategories')}>
      {[{ slug: '', name: t('all') }, ...(categories.data ?? [])].map(({ name, slug }) => (
        <button
          key={slug}
          className={s.chip}
          aria-pressed={value === slug}
          onClick={() => onSelect(slug)}
        >
          {name}
        </button>
      ))}
    </Slider>
  )
}
