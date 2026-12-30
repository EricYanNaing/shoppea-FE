import { PolicyConsent } from '@/views/policies/components/policy-consent'
import { policyInput } from '@/views/policies/utils/policy-helper'
import { useQueryClient } from '@tanstack/react-query'
import { CheckoutSteps } from '@/views/cart/components/checkout-steps'
import { useState } from 'react'
import { Link, Navigate, useNavigate, useOutletContext } from 'react-router-dom'
import { ArrowLeft, MapPin, Pencil, Truck, Wallet } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { mock } from '@/configs/environment'
import type { User } from '@/views/login/types'
import { useDelivery } from '@/views/profile/queries/useProfile'
import { formatAddress } from '@/views/profile/utils/profile-helper'
import { isAxiosError } from 'axios'
import { useCart } from '@/views/cart/queries/useCart'
import { groupByShop } from '@/views/cart/utils/cart-helper'
import { OrderSummary } from '@/views/cart/components/order-summary'
import { readAttempt } from '../../api/checkoutApi'
import { useCheckout } from '../../queries/useCheckout'
import { shippingFee } from '../../utils/checkout-helper'
import { Shipment } from '../../components/shipment'
import type { Shipping } from '../../types'
import s from './CheckoutPage.module.scss'
export function CheckoutPage() {
  const { t, i18n } = useTranslation()
  const [agreed, setAgreed] = useState('')
  const [invalid, setInvalid] = useState(false)
  const checked = agreed === i18n.language
  const user = useOutletContext<User>()
  const saved = useDelivery(user.id)
  const delivery = saved.data ?? { phone: '', address: null }
  const { lines, loading, busy, error, retry } = useCart()
  const items = lines.filter((item) => item.selected)
  const groups = groupByShop(items)
  const ready = !!(delivery.address && delivery.phone)
  const cache = useQueryClient()
  const key = ['checkoutDraft', user.id]
  const draft = cache.getQueryData<{ shipping: Shipping; notes: string }>(key)
  const [attempt] = useState(() => (mock ? null : readAttempt(user.id)?.body))
  const [shipping, setShipping] = useState<Shipping>(draft?.shipping ?? attempt?.shipping ?? {})
  const [notes, setNotes] = useState(draft?.notes ?? attempt?.delivery.notes ?? '')
  const order = useCheckout()
  const navigate = useNavigate()
  const edit = '/profile?from=checkout'
  if (order.data)
    return <Navigate replace to={'/orders/confirmation/' + encodeURIComponent(order.data.id)} />
  if (saved.isError)
    return (
      <button className="secondary" onClick={() => void saved.refetch()}>
        {t('retry')}
      </button>
    )
  if (saved.isPending) return <progress aria-label={t('loading')} />
  if (loading) return <progress aria-label={t('loading')} />
  if (error)
    return (
      <button className="secondary" onClick={() => void retry()}>
        {t('retry')}
      </button>
    )
  if (!items.length && order.isPending) return <progress aria-label={t('loading')} />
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
    if (order.isPending) return
    if (!checked) {
      setInvalid(true)
      const box = document.querySelector<HTMLInputElement>('#checkout-policy input')
      box?.focus({ preventScroll: true })
      box?.scrollIntoView?.({ block: 'center' })
      return
    }
    remember()
    order.mutate({
      policy: policyInput(i18n.language),
      lines: items,
      delivery,
      shipping,
      notes,
      userId: user.id,
      name: user.name,
    })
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
        {t(mock ? 'orderDemo' : 'splitNotice')}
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
              {t('directPayment')}
            </div>
          </section>
        </div>
        <div className={s.side}>
          {order.isError && (
            <p role="alert">
              {t(
                order.error.message === 'cartChanged' ||
                  (isAxiosError(order.error) && order.error.response?.status === 409)
                  ? 'cartChanged'
                  : 'failed',
              )}
            </p>
          )}
          {ready && (
            <div id="checkout-policy" inert={order.isPending}>
              <PolicyConsent
                checkout
                checked={checked}
                change={(value) => {
                  setAgreed(value ? i18n.language : '')
                  setInvalid(false)
                }}
                invalid={invalid}
              />
            </div>
          )}
          <OrderSummary
            items={items}
            currency={items[0].product.currency}
            shipping={shippingFee(groups, shipping)}
            action={ready ? (mock ? 'placeOrder' : 'submitOrder') : 'completeProfile'}
            onAction={submit}
            disabled={order.isPending || busy}
          />
        </div>
      </div>
    </div>
  )
}
