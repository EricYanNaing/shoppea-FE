import { mock } from '@/configs/environment'
import { ShoppingBag, LockKeyhole } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatPrice } from '@/views/product-detail/utils/product-helper'
import { subtotal, units } from '../../utils/cart-helper'
import type { CartLine } from '../../types'
import s from './OrderSummary.module.scss'
type Props = {
  items: CartLine[]
  currency: string
  shipping?: number
  action: string
  onAction: () => void
  disabled?: boolean
}
export function OrderSummary({ items, currency, shipping, action, onAction, disabled }: Props) {
  const { t, i18n } = useTranslation()
  const money = formatPrice(i18n.language, currency)
  const count = units(items)
  const checkout = shipping !== undefined
  const total = money(subtotal(items) + (shipping ?? 0))
  return (
    <aside className={s.summary} data-checkout={checkout}>
      <h2>
        {t('orderSummary')}
        <span>{count}</span>
      </h2>
      {checkout && (
        <div className={s.thumbs}>
          {items.slice(0, 5).map(({ variant, product, quantity }) => (
            <div key={variant.id}>
              <img src={variant.imageUrl || product.mainImageUrl} alt={product.name} />
              <b>{quantity}</b>
            </div>
          ))}
        </div>
      )}
      <div className={s.prices}>
        <div>
          {t('subtotal')}
          <span>{money(subtotal(items))}</span>
        </div>
        <div>
          {t('shipping')}
          <span>{checkout ? money(shipping) : t('atCheckout')}</span>
        </div>
        <div className={s.total}>
          {t('grandTotal')}
          <strong>{total}</strong>
        </div>
      </div>
      <p>{t(mock ? 'orderDemo' : 'directPayment')}</p>
      <div className={s.bar}>
        <div>
          {t('grandTotal')}
          <strong>{total}</strong>
        </div>
        <button className="primary" onClick={onAction} disabled={disabled || !count}>
          {checkout ? <LockKeyhole size={18} /> : <ShoppingBag size={18} />}
          {t(action)}
          {!checkout && ' (' + count + ')'}
        </button>
      </div>
    </aside>
  )
}
