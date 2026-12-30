import { MerchantContact } from '@/components/merchant-contact'
import { ShareQr } from './ShareQr'
import { useState } from 'react'
import { ChevronDown, Copy, Download, Store } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { mock } from '@/configs/environment'
import { formatPrice } from '@/views/product-detail/utils/product-helper'
import { orderDate } from '../../utils/order-helper'
import { OrderTracking } from '../order-tracking'
import { useOrder, useQr } from '../../queries/useOrders'
import type { OrderSummary, OrderDetail } from '../../types'
import s from './OrderCard.module.scss'

export function Retry({ retry }: { retry: () => void }) {
  const { t } = useTranslation()
  return (
    <p role="alert">
      {t('failed')}{' '}
      <button className="secondary" onClick={() => retry()}>
        {t('retry')}
      </button>
    </p>
  )
}
function OrderCode({ order }: { order: OrderDetail }) {
  const { t } = useTranslation()
  const qr = useQr(order.id)
  return (
    <div className={s.code}>
      {qr.data ? (
        <>
          <img src={qr.data} alt={t('orderQr', { shop: order.storeName })} />
          <ShareQr id={order.id} src={qr.data} />
          <a className="secondary" href={qr.data} download={order.id + (mock ? '.svg' : '.png')}>
            <Download size={16} />
            {t('saveQr')}
          </a>
        </>
      ) : qr.isError ? (
        <Retry retry={qr.refetch} />
      ) : (
        <progress aria-label={t('loading')} />
      )}
    </div>
  )
}
function Receipt({ order }: { order: OrderDetail }) {
  const { t, i18n } = useTranslation()
  const money = formatPrice(i18n.language, order.currency)
  const a = order.address
  return (
    <div className={s.receipt}>
      <div>
        {order.items.map((item) => (
          <div key={item.variantId} className={s.item}>
            {item.imageUrl && <img src={item.imageUrl} alt="" />}
            <div>
              {item.productName}
              <small>
                {item.variantLabel} × {item.quantity}
              </small>
            </div>
            <strong>{money(item.quantity * item.unitPriceMinor)}</strong>
          </div>
        ))}
        <div className={s.row}>
          {t(order.shippingMethod === 'EXPRESS' ? 'express' : 'standard')}
          <span>{money(order.shippingMinor)}</span>
        </div>
        <div className={s.row}>
          <b>{t('shopSubtotal')}</b>
          <strong>{money(order.totalMinor)}</strong>
        </div>
        <div className={s.destination}>
          <b>{t('deliveryAddress')}</b>
          <div>
            {a.name} · {a.phone}
          </div>
          {[a.street, a.city, a.region, a.postalCode, a.country].filter(Boolean).join(', ')}
          {a.notes && <div>{a.notes}</div>}
        </div>
      </div>
      <OrderCode order={order} />
    </div>
  )
}
export function OrderCard({ summary, receipt }: { summary: OrderSummary; receipt?: OrderDetail }) {
  const { t, i18n } = useTranslation()
  const [expanded, setExpanded] = useState(false)
  const detail = useOrder(summary.id, expanded, summary.updatedAt)
  const order = receipt ?? (expanded ? detail.data : undefined)
  const current =
    order && Date.parse(order.updatedAt) > Date.parse(summary.updatedAt) ? order : summary
  const pending = current.status === 'PENDING' && current.paymentStatus === 'UNPAID'
  const confirmed = current.status === 'CONFIRMED' && current.paymentStatus === 'UNPAID'
  const message =
    t('orderMessage', {
      shop: current.storeName,
      id: current.id,
      total: formatPrice(i18n.language, current.currency)(current.totalMinor),
    }) +
    '\n' +
    t(pending ? 'askConfirmation' : confirmed ? 'askPayment' : 'askOrder')
  async function copy() {
    try {
      await navigator.clipboard.writeText(current.id)
      toast.success(t('copiedId'))
    } catch {
      toast.error(t('failed'))
    }
  }
  return (
    <article className={s.card}>
      <div className={s.top}>
        <div>
          <h2>
            <Store size={19} />
            {current.storeName}
          </h2>
          <button className={s.copy} onClick={copy} aria-label={t('copyId') + ' ' + current.id}>
            {current.id}
            <Copy size={14} />
          </button>
          <small>{orderDate(current.createdAt, i18n.language)}</small>
        </div>
        <div className={s.status}>
          <b>{t('orderState.' + current.status)}</b>
          <small>{t('paymentState.' + current.paymentStatus)}</small>
        </div>
      </div>
      <div className={s.contact}>
        <MerchantContact
          name={current.storeName}
          contacts={current.store?.contacts}
          message={message}
          pending={pending}
        />
      </div>
      {order && current.status === 'PENDING' && (
        <p className={s.until}>
          {t('confirmBy', { date: orderDate(current.expiresAt, i18n.language) })}
        </p>
      )}
      {!receipt && (
        <button
          className={s.toggle}
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <strong>{formatPrice(i18n.language, current.currency)(current.totalMinor)}</strong>
          <span>
            {t(expanded ? 'hideOrder' : 'openOrder')}
            <ChevronDown size={18} />
          </span>
        </button>
      )}
      {order ? (
        <>
          {!receipt && <OrderTracking order={order} />}
          <Receipt order={order} />
        </>
      ) : (
        expanded &&
        (detail.isError ? <Retry retry={detail.refetch} /> : <progress aria-label={t('loading')} />)
      )}
    </article>
  )
}
