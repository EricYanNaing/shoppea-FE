import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import s from './CheckoutSteps.module.scss'
export function CheckoutSteps({
  checkout = false,
  confirmation = false,
}: {
  checkout?: boolean
  confirmation?: boolean
}) {
  const { t } = useTranslation()
  const active = confirmation ? 2 : checkout ? 1 : 0
  return (
    <div className={s.steps} data-checkout={checkout || confirmation}>
      {['cart', 'checkout', 'confirmation'].map((key, i) => (
        <span key={key} data-done={i < active} aria-current={i === active ? 'step' : undefined}>
          <b>{i < active ? <Check size={14} /> : i + 1}</b>
          {t(key)}
        </span>
      ))}
    </div>
  )
}
