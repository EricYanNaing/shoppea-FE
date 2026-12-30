import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CircleCheck, ArrowRight } from 'lucide-react'
import { mock } from '@/configs/environment'
import { CheckoutSteps } from '@/views/cart/components/checkout-steps'
import { MobileMenu } from '@/views/home/components/mobile-menu'
import { formatPrice } from '@/views/product-detail/utils/product-helper'
import { OrderCard, Retry } from '../../components/order-card'
import { useConfirmation } from '../../queries/useOrders'
import s from './OrderConfirmationPage.module.scss'

export function OrderConfirmationPage() {
  const { t, i18n } = useTranslation()
  const { checkoutId } = useParams()
  const result = useConfirmation(checkoutId ?? '')
  const checkout = result.data
  return (
    <div data-account className={s.page}>
      <div className={s.steps}>
        <CheckoutSteps confirmation />
      </div>
      {result.isPending ? (
        <progress aria-label={t('loading')} />
      ) : !checkout ? (
        <Retry retry={result.refetch} />
      ) : (
        <>
          <div className={s.title}>
            <CircleCheck size={38} />
            <h1>{t(mock ? 'confirmed' : 'orderPlaced')}</h1>
            <p>{t(mock ? 'demoDone' : 'qrHelp')}</p>
          </div>
          <div className={s.total}>
            <span>
              {t('shipments')} ({checkout.orders.length})
            </span>
            <strong>
              {t('grandTotal')} ·{' '}
              {formatPrice(i18n.language, checkout.currency)(checkout.totalMinor)}
            </strong>
          </div>
          {checkout.orders.map((order) => (
            <OrderCard key={order.id} summary={order} receipt={order} />
          ))}
        </>
      )}
      <div className={s.actions}>
        <Link className="primary" to="/orders">
          {t('myOrders')}
          <ArrowRight size={17} />
        </Link>
        <Link className="secondary" to="/products">
          {t('browse')}
        </Link>
      </div>
      <MobileMenu />
    </div>
  )
}
