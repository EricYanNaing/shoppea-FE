import { ChevronDown, FileText } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Product, ProductVariant } from '../../types'
import s from './ProductOverview.module.scss'
export function ProductOverview({
  product,
  variant,
}: {
  product: Product
  variant?: ProductVariant
}) {
  const { t } = useTranslation()
  const specs = [
    ['SKU', variant?.sku],
    [t('categories'), product.categories.map((c) => c.name).join(', ')],
    [
      t('variant'),
      variant && !Object.values(variant.options).includes(variant.label) ? variant.label : null,
    ],
    ...Object.entries(variant?.options ?? {}),
  ].filter(([, v]) => v)
  return (
    <details open className={s.overview}>
      <summary>
        <FileText size={18} />
        {t('detail')}
        <ChevronDown size={18} />
      </summary>
      <div>
        {product.description && (
          <section>
            <h2>{t('description')}</h2>
            <p>{product.description}</p>
          </section>
        )}
        <section className={s.specs}>
          <h2>{t('specs')}</h2>
          <dl>
            {specs.map(([label, value], i) => (
              <div key={i}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </details>
  )
}
