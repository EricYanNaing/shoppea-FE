import { Link } from 'react-router-dom'
import { useState } from 'react'
import { ChevronDown, Minus, Plus, Store, Trash2, Check, Truck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { productPath, formatPrice, priceOf } from '@/views/product-detail/utils/product-helper'
import { shopPath } from '@/views/shop-detail/constants/shop-detail'
import { imageFallback } from '@/views/shop-detail/utils/shop-helper'
import { subtotal } from '../../utils/cart-helper'
import type { Group, CartLine } from '../../types'
import s from './CartGroup.module.scss'

export function CartGroup({
  group,
  update,
  changeVariant,
  remove,
}: {
  group: Group
  update: (items: CartLine[], patch: Partial<Pick<CartLine, 'quantity' | 'selected'>>) => void
  changeVariant: (line: CartLine, variant: CartLine['variant']) => void
  remove: (items: CartLine[]) => void
}) {
  const { t, i18n } = useTranslation()
  const [open, setOpen] = useState('')
  const { shop, items } = group
  const money = formatPrice(i18n.language, items[0].product.currency)
  const selected = items.filter((line) => line.selected)
  return (
    <section className={s.card}>
      <div className={s.head}>
        <input
          type="checkbox"
          checked={selected.length === items.length}
          aria-label={t('selectAll') + ' · ' + shop.name}
          onChange={(e) => update(items, { selected: e.target.checked })}
        />
        <Link to={shopPath(shop.slug)}>
          <Store size={20} />
          {shop.name}
        </Link>
      </div>
      {items.map((line) => {
        const { product, variant, quantity } = line
        return (
          <div className={s.row} key={variant.id}>
            <input
              type="checkbox"
              checked={line.selected}
              aria-label={product.name + ' · ' + variant.label}
              onChange={(e) => update([line], { selected: e.target.checked })}
            />
            <img src={variant.imageUrl || product.mainImageUrl} onError={imageFallback} alt="" />
            <div className={s.details}>
              <Link
                to={productPath(product, shop.slug)}
                state={{ fromCatalog: true, selection: { variantId: variant.id, quantity } }}
              >
                {product.name}
              </Link>
              <div className={s.meta}>
                {product.variants.filter((v) => v.isActive).length > 1 ? (
                  <button
                    className={s.picker}
                    aria-label={t('variant') + ' · ' + variant.label}
                    aria-expanded={open === variant.id}
                    onClick={() => setOpen(open === variant.id ? '' : variant.id)}
                  >
                    {variant.label}
                    <ChevronDown size={14} />
                  </button>
                ) : (
                  <span>{variant.label}</span>
                )}
                <span>
                  <Check size={15} />
                  {t('left', { count: variant.availableQuantity })}
                </span>
              </div>
              <div className={s.stepper}>
                <button
                  aria-label={t('decrease') + ' · ' + product.name}
                  disabled={quantity <= 1}
                  onClick={() => update([line], { quantity: quantity - 1 })}
                >
                  <Minus size={16} />
                </button>
                <output>{quantity}</output>
                <button
                  aria-label={t('increase') + ' · ' + product.name}
                  disabled={quantity >= variant.availableQuantity}
                  onClick={() => update([line], { quantity: quantity + 1 })}
                >
                  <Plus size={16} />
                </button>
              </div>
              <strong>{money(priceOf(variant) * quantity)}</strong>
              <button
                className={s.remove}
                aria-haspopup="dialog"
                aria-label={t('removeItem') + ' · ' + product.name}
                onClick={() => remove([line])}
              >
                <Trash2 size={16} />
                <span>{t('removeItem')}</span>
              </button>
            </div>
            {open === variant.id && (
              <div className={s.options} role="group" aria-label={t('variant')}>
                {product.variants
                  .filter((v) => v.isActive)
                  .map((v) => (
                    <button
                      key={v.id}
                      aria-pressed={v.id === variant.id}
                      disabled={v.availableQuantity < quantity}
                      onClick={() => {
                        if (v.id !== variant.id) changeVariant(line, v)
                        setOpen('')
                      }}
                    >
                      {v.label} · {money(priceOf(v))}
                    </button>
                  ))}
              </div>
            )}
          </div>
        )
      })}
      <div className={s.sub}>
        <span>
          <Truck size={16} />
          {t('shippingLater')}
        </span>
        <span>
          {t('shopSubtotal')} <b>{money(subtotal(selected))}</b>
        </span>
      </div>
    </section>
  )
}
