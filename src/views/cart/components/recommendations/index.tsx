import { Slider } from '@/components/slider'
import { ProductCard } from '@/components/product-card'
import { useProducts } from '@/views/home/queries/useHome'
import { useTranslation } from 'react-i18next'
import type { CartLine } from '../../types'
import s from './Recommendations.module.scss'

export function Recommendations({ lines }: { lines: CartLine[] }) {
  const { t } = useTranslation()
  const shop = lines[0].shop
  const products = useProducts({ storeId: shop.id, limit: 9 })
  const related =
    products.data?.data.filter((p) => !lines.some((line) => line.product.id === p.id)) ?? []
  if (!related.length) return null
  const title = t('moreShop', { name: shop.name })
  return (
    <section className={s.related}>
      <h2>{title}</h2>
      <Slider label={title} headerControls>
        {related.map((product) => (
          <ProductCard key={product.id} product={product} shop={shop} disabled={false} />
        ))}
      </Slider>
    </section>
  )
}
