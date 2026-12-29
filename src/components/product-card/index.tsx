import { useRef } from 'react'
import { useCardEntrance } from '@/hooks/useCardEntrance'
import { useAddToCart } from '@/views/cart/queries/useCart'
import { Plus, ShoppingCart } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import {
  productPath,
  formatPrice,
  initialVariant,
  priceOf,
} from '@/views/product-detail/utils/product-helper'
import type { Product, Shop } from '@/views/home/types'
import s from './ProductCard.module.scss'

export function ProductCard({
  storefront = false,
  product,
  shop,
  disabled,
}: {
  storefront?: boolean
  product: Product
  shop?: Shop
  disabled: boolean
}) {
  const { t, i18n } = useTranslation()
  const ref = useRef<HTMLElement>(null)
  useCardEntrance(ref)
  const add = useAddToCart()
  const cheapest = initialVariant(product)
  const sale = cheapest?.isOnSale ? cheapest.salePriceMinor : null
  const price = cheapest ? priceOf(cheapest) : product.priceMinor
  const money = formatPrice(i18n.language, product.currency)
  return (
    <article ref={ref} data-storefront={storefront} className={s.card}>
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
        <span className={s.vendor}>{shop?.name ?? product.categories[0]?.name}</span>
        <h3>
          <Link
            className={s.link}
            state={{ fromCatalog: true }}
            to={productPath(product, shop?.slug)}
          >
            {product.name}
          </Link>
        </h3>
        <div className={s.footer}>
          <div className={s.prices}>
            <strong>{money(price)}</strong>
            {sale != null && <del>{money(cheapest.regularPriceMinor)}</del>}
          </div>
          {!cheapest?.availableQuantity ? (
            <span className={s.sold}>{t('outOfStock')}</span>
          ) : (
            <button
              aria-label={t('add') + ' · ' + product.name}
              title={t('add')}
              disabled={disabled}
              onClick={() => void add(product, shop)}
            >
              <ShoppingCart size={19} />
              {storefront && <Plus size={20} />}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
