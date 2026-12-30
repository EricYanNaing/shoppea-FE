import { useTranslation } from 'react-i18next'
import type { OrderDetail } from '../../types'
import { orderDate } from '../../utils/order-helper'
import s from './OrderTracking.module.scss'

export function OrderTracking({
  order,
}: {
  order: Pick<OrderDetail, 'status' | 'paymentStatus' | 'updatedAt' | 'history'>
}) {
  const { t, i18n } = useTranslation()
  // The API also records payment-only changes under the same fulfillment status.
  const events = (order.history ?? []).filter(
    (event, index, all) => event.status !== all[index - 1]?.status,
  )
  if (events.at(-1)?.status !== order.status) events.push({ ...order, createdAt: order.updatedAt })
  return (
    <section className={s.tracking}>
      <h3>{t('tracking')}</h3>
      <ol aria-label={t('tracking')}>
        {events.reverse().map(({ status, createdAt }, index) => (
          <li key={status} aria-current={index === 0 ? 'step' : undefined}>
            <span>{t('orderState.' + status)}</span>
            <time dateTime={createdAt}>{orderDate(createdAt, i18n.language)}</time>
          </li>
        ))}
      </ol>
    </section>
  )
}
