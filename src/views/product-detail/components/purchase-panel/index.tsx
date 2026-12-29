import { shopPath } from '@/views/shop-detail/constants/shop-detail'
import { ArrowUpRight, Minus, Plus, Share2, ShoppingCart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { VariantPicker } from '../variant-picker'
import type { Product, Shop, ProductVariant, Selection } from '../../types'
import { formatPrice, priceOf } from '../../utils/product-helper'
import s from './PurchasePanel.module.scss'

type Props = {
  product: Product
  shop: Shop
  variant?: ProductVariant
  quantity: number
  change: (value: Selection) => void
  add: () => void
  pending: boolean
}
export function PurchasePanel({ product, shop, variant, quantity, change, add, pending }: Props) {
  const { t, i18n } = useTranslation()
  const money = formatPrice(i18n.language, product.currency)
  const price = variant ? priceOf(variant) : product.priceMinor
  const stock = variant?.availableQuantity ?? 0
  const total = money(price * quantity)
  const storeUrl = shopPath(shop.slug)
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: product.name, url: location.href })
      else {
        await navigator.clipboard.writeText(location.href)
        toast.success(t('copied'))
      }
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) toast.error(t('failed'))
    }
  }
  return (
    <section className={s.panel}>
      <div className={s.seller}>
        <Link to={storeUrl}>
          {shop.logoUrl && <img src={shop.logoUrl} alt="" />}
          {shop.name}
        </Link>
        <Link to={storeUrl}>
          {t('viewShop')} <ArrowUpRight size={16} />
        </Link>
      </div>
      <h1>{product.name}</h1>
      <div className={s.price} aria-live="polite">
        <strong>{money(price)}</strong>
        {variant && price < variant.regularPriceMinor && (
          <>
            <del>{money(variant.regularPriceMinor)}</del>
            {product.discountPercent && <span>−{product.discountPercent}%</span>}
          </>
        )}
      </div>
      {variant && (
        <VariantPicker
          variants={product.variants}
          selected={variant}
          onSelect={(next) => {
            if (next.id !== variant.id) change({ variantId: next.id, quantity: 1 })
          }}
        />
      )}
      <div className={s.stock} data-empty={!stock} role="status">
        {stock ? t('stock') + ' · ' + t('left', { count: stock }) : t('outOfStock')}
      </div>
      <div className={s.controls}>
        <div className={s.quantity}>
          <span>{t('quantity')}</span>
          <div className={s.stepper}>
            <button
              aria-label={t('decrease')}
              disabled={quantity <= 1 || !stock}
              onClick={() => change({ variantId: variant!.id, quantity: quantity - 1 })}
            >
              <Minus size={16} />
            </button>
            <output aria-label={t('quantity')}>{stock ? quantity : 0}</output>
            <button
              aria-label={t('increase')}
              disabled={quantity >= stock}
              onClick={() => change({ variantId: variant!.id, quantity: quantity + 1 })}
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
        <div className={s.purchase}>
          <div className={s.total}>
            {t('total')}
            <strong>{stock ? total : '—'}</strong>
          </div>
          <button className={s.add} disabled={!stock || pending} onClick={add}>
            <ShoppingCart size={18} />
            {t('add')}
            {!!stock && <span> · {total}</span>}
          </button>
          <button
            className={s.share}
            aria-label={t('share')}
            title={t('share')}
            onClick={() => void share()}
          >
            <Share2 size={18} />
          </button>
        </div>
      </div>
    </section>
  )
}
