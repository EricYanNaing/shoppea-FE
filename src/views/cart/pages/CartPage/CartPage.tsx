import { CheckoutSteps } from '../../components/checkout-steps'
import { Recommendations } from '../../components/recommendations'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ShoppingBag, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { MobileMenu } from '@/views/home/components/mobile-menu'
import { useCart } from '../../queries/useCart'
import { addLine, groupByShop } from '../../utils/cart-helper'
import { CartGroup } from '../../components/cart-group'
import { OrderSummary } from '../../components/order-summary'
import type { CartLine } from '../../types'
import s from './CartPage.module.scss'
export function CartPage() {
  const { t } = useTranslation()
  const { lines, count, save } = useCart()
  const navigate = useNavigate()
  const selected = lines.filter((item) => item.selected)
  function update(items: CartLine[], patch: Partial<Pick<CartLine, 'quantity' | 'selected'>>) {
    save((current) =>
      current.map((line) =>
        items.some((i) => i.variant.id === line.variant.id) ? { ...line, ...patch } : line,
      ),
    )
  }
  function changeVariant(item: CartLine, variant: CartLine['variant']) {
    try {
      save((current) => {
        const old = current.find((line) => line.variant.id === item.variant.id)
        if (!old) return current
        const other = current.find((line) => line.variant.id === variant.id)
        if (!other) return current.map((line) => (line === old ? { ...line, variant } : line))
        return addLine(
          current.filter((line) => line !== old),
          { ...old, variant, selected: old.selected && other.selected },
        )
      })
    } catch {
      toast.error(t('stockLimit'))
    }
  }
  function remove(items: CartLine[]) {
    if (window.confirm(t('confirmRemove', { count: items.length }))) {
      save((current) =>
        current.filter((line) => !items.some((i) => i.variant.id === line.variant.id)),
      )
      toast.success(t('removed'))
    }
  }
  return (
    <div className={s.page}>
      <div className={s.heading}>
        <Link to="/products" aria-label={t('browse')}>
          <ArrowLeft size={21} />
        </Link>
        <h1>
          {t('shoppingCart')} ({count})
        </h1>
        <CheckoutSteps />
        {count > 0 && (
          <button aria-label={t('clearCart')} onClick={() => remove(lines)}>
            <Trash2 size={20} />
          </button>
        )}
      </div>
      {!lines.length ? (
        <div className={s.empty}>
          <ShoppingBag size={44} />
          <h2>{t('emptyCart')}</h2>
          <Link className="primary" to="/products">
            {t('browse')}
          </Link>
        </div>
      ) : (
        <div className={s.layout}>
          <div className={s.groups}>
            <div className={s.toolbar}>
              <label>
                <input
                  type="checkbox"
                  checked={selected.length === lines.length}
                  onChange={(e) => update(lines, { selected: e.target.checked })}
                />
                {t('selectAll')}
              </label>
              <button disabled={!selected.length} onClick={() => remove(selected)}>
                <Trash2 size={16} />
                {t('clearSelected')}
              </button>
            </div>
            {groupByShop(lines).map((group) => (
              <CartGroup
                key={group.shop.id}
                group={group}
                changeVariant={changeVariant}
                update={update}
                remove={remove}
              />
            ))}
            <Recommendations lines={lines} />
          </div>
          <OrderSummary
            items={selected}
            currency={lines[0].product.currency}
            action="checkout"
            onAction={() => navigate('/checkout')}
          />
        </div>
      )}
      <MobileMenu />
    </div>
  )
}
