import { useQueryClient } from '@tanstack/react-query'
import { CheckoutSteps } from '@/views/cart/components/checkout-steps'
import { useState } from 'react'
import { Link, Navigate, useNavigate, useOutletContext } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, MapPin, Pencil, Truck, Wallet } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { mock } from '@/configs/environment'
import type { User } from '@/views/login/types'
import { useDelivery } from '@/views/profile/queries/useProfile'
import { formatAddress } from '@/views/profile/utils/profile-helper'
import { formatPrice } from '@/views/product-detail/utils/product-helper'
import { useCart } from '@/views/cart/queries/useCart'
import { groupByShop } from '@/views/cart/utils/cart-helper'
import { OrderSummary } from '@/views/cart/components/order-summary'
import { useCheckout } from '../../queries/useCheckout'
import { shippingFee } from '../../utils/checkout-helper'
import { Shipment } from '../../components/shipment'
import type { Shipping } from '../../types'
import s from './CheckoutPage.module.scss'
export function CheckoutPage() {
  const { t, i18n } = useTranslation()
  const user = useOutletContext<User>()
  const { data: delivery } = useDelivery(user.id)
  const { lines, save } = useCart()
  const items = lines.filter((item) => item.selected)
  const groups = groupByShop(items)
  const ready = !!(delivery.address && delivery.phone)
  const cache = useQueryClient()
  const key = ['checkoutDraft', user.id]
  const draft = cache.getQueryData<{ shipping: Shipping; notes: string }>(key)
  const [shipping, setShipping] = useState<Shipping>(draft?.shipping ?? {})
  const [notes, setNotes] = useState(draft?.notes ?? '')
  const order = useCheckout()
  const navigate = useNavigate()
  const edit = '/profile?from=checkout'
  if (order.data)
    return (
      <section className={s.success}>
        <CheckCircle2 size={52} />
        <h1>{t('confirmed')}</h1>
        <strong>
          #{order.data.id} · {formatPrice(i18n.language, order.data.currency)(order.data.total)}
        </strong>
        <p>{t('demoDone')}</p>
        <Link to="/products" className="primary">
          {t('browse')}
        </Link>
      </section>
    )
  if (!items.length) return <Navigate replace to="/cart" />
  function remember() {
    cache.setQueryData(key, { shipping, notes })
  }
  function submit() {
    if (!ready) {
      remember()
      navigate(edit)
      return
    }
    if (!mock || order.isPending) return
    order.mutate(
      { lines: items, delivery, shipping, notes, email: user.email, name: user.name },
      {
        onSuccess: () => {
          cache.removeQueries({ queryKey: key })
          save((current) =>
            current.filter((line) => !items.some((i) => i.variant.id === line.variant.id)),
          )
          document.documentElement.scrollTop = 0
        },
      },
    )
  }
  return (
    <div className={s.page}>
      <div className={s.top}>
        <Link to="/cart" aria-label={t('cart')}>
          <ArrowLeft size={20} />
        </Link>
        <h1>{t('checkout')}</h1>
        <CheckoutSteps checkout />
      </div>
      <div className={s.notice}>
        <Truck size={22} />
        {t('orderDemo')}
      </div>
      <div className={s.layout}>
        <div className={s.sections} inert={order.isPending}>
          <section>
            <h2>
              <b>1</b>
              {t('contact')}
              <Link onClick={remember} to={edit} aria-label={t('editContact')}>
                <Pencil size={16} />
              </Link>
            </h2>
            <div className={s.panel}>
              <div className={s.avatar}>{Array.from(user.name)[0]}</div>
              <div>
                <strong>{user.name}</strong>
                <p>{user.email}</p>
                <p>{delivery.phone || t('noPhone')}</p>
              </div>
            </div>
          </section>
          <section>
            <h2>
              <b>2</b>
              {t('deliveryAddress')}
              <Link onClick={remember} to={edit}>
                {t(delivery.address ? 'edit' : 'addAddress')}
              </Link>
            </h2>
            <div className={s.panel}>
              <MapPin size={20} />
              <div>
                <strong>{user.name}</strong>
                <p>{delivery.address ? formatAddress(delivery.address) : t('noAddress')}</p>
              </div>
            </div>
            <label className={s.notes}>
              {t('instructions')}
              <input value={notes} maxLength={240} onChange={(e) => setNotes(e.target.value)} />
            </label>
          </section>
          <section className={s.shipments}>
            <h2>
              <b>3</b>
              {t('shipments')} ({groups.length})
            </h2>
            {groups.map((group) => (
              <Shipment
                key={group.shop.id}
                group={group}
                shipping={shipping}
                change={setShipping}
              />
            ))}
          </section>
          <section>
            <h2>
              <b>4</b>
              {t('paymentMethod')}
            </h2>
            <div className={s.panel}>
              <Wallet size={22} />
              {t('demoPayment')}
            </div>
          </section>
        </div>
        <div className={s.side}>
          {order.isError && (
            <p role="alert">
              {t(order.error.message === 'cartChanged' ? 'cartChanged' : 'failed')}
            </p>
          )}
          {!mock && <p role="alert">{t('checkoutUnavailable')}</p>}
          <OrderSummary
            items={items}
            currency={items[0].product.currency}
            shipping={shippingFee(groups, shipping)}
            action={ready ? 'placeOrder' : 'completeProfile'}
            onAction={submit}
            disabled={order.isPending || !mock}
          />
        </div>
      </div>
    </div>
  )
}
