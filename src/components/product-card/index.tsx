import { ShoppingCart } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Product } from '@/views/home/types'
import s from './ProductCard.module.scss'

export function ProductCard({
  product,
  shopName,
  disabled,
  onAdd,
}: {
  product: Product
  shopName?: string
  disabled: boolean
  onAdd: () => void
}) {
  const { t, i18n } = useTranslation()
  const available = product.variants.filter((v) => v.availableQuantity > 0)
  const cheapest = available.sort(
    (a, b) => (a.salePriceMinor ?? a.regularPriceMinor) - (b.salePriceMinor ?? b.regularPriceMinor),
  )[0]
  const sale = cheapest?.isOnSale ? cheapest.salePriceMinor : null
  const price = sale ?? cheapest?.regularPriceMinor ?? product.priceMinor
  const formatter = new Intl.NumberFormat(i18n.language, {
    style: 'currency',
    currency: product.currency,
    currencyDisplay: 'narrowSymbol',
  })
  const divisor = 10 ** (formatter.resolvedOptions().maximumFractionDigits ?? 2)
  return (
    <article className={s.card}>
      <div className={s.photo}>
        <img
          src={product.mainImageUrl || '/market.svg'}
          alt=""
          loading="lazy"
          onError={(e) => {
            if (e.currentTarget.getAttribute('src') !== '/market.svg')
              e.currentTarget.src = '/market.svg'
          }}
        />
        {sale != null && product.discountPercent != null && (
          <span className={s.sale}>-{product.discountPercent}%</span>
        )}
      </div>
      <div className={s.body}>
        <span className={s.vendor}>{shopName ?? product.categories[0]?.name}</span>
        <h3>{product.name}</h3>
        <div className={s.footer}>
          <div className={s.prices}>
            <strong>{formatter.format(price / divisor)}</strong>
            {sale != null && <del>{formatter.format(cheapest.regularPriceMinor / divisor)}</del>}
          </div>
          {!available.length ? (
            <span className={s.sold}>{t('outOfStock')}</span>
          ) : (
            <button
              aria-label={t('add') + ' · ' + product.name}
              title={t('add')}
              disabled={disabled}
              onClick={onAdd}
            >
              <ShoppingCart size={19} />
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
