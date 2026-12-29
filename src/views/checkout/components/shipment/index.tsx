import { Store } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatPrice, priceOf } from '@/views/product-detail/utils/product-helper'
import type { Group } from '@/views/cart/types'
import { subtotal } from '@/views/cart/utils/cart-helper'
import { methods } from '../../constants/checkout'
import type { Shipping } from '../../types'
import rates from '../../fake-responses/shipping.json'
import s from './Shipment.module.scss'
export function Shipment({
  group,
  shipping,
  change,
}: {
  group: Group
  shipping: Shipping
  change: (next: Shipping) => void
}) {
  const { shop, items } = group
  const { t, i18n } = useTranslation()
  const money = formatPrice(i18n.language, items[0].product.currency)
  const method = shipping[shop.id] ?? 'standard'
  return (
    <div className={s.box}>
      <h3>
        <Store size={19} />
        {shop.name}
      </h3>
      {items.map(({ variant, product, quantity }) => (
        <div key={variant.id} className={s.item}>
          <img alt="" src={variant.imageUrl || product.mainImageUrl} />
          <div>
            {product.name}
            <span>
              {variant.label} · {t('quantity')} {quantity}
            </span>
          </div>
          <strong>{money(priceOf(variant) * quantity)}</strong>
        </div>
      ))}
      <div className={s.options}>
        {methods
          .filter((m) => m === 'standard' || items[0].product.currency === rates.currency)
          .map((m) => (
            <label key={m}>
              <input
                type="radio"
                name={shop.id}
                checked={method === m}
                onChange={() => change({ ...shipping, [shop.id]: m })}
              />
              <span>{t(m)}</span>
              <b>{rates[m] ? money(rates[m]) : t('free')}</b>
            </label>
          ))}
      </div>
      <div className={s.total}>
        {t('shopSubtotal')} <b>{money(subtotal(items) + rates[method])}</b>
      </div>
    </div>
  )
}
