import { Store } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import s from './MerchantBanner.module.scss'

export function MerchantBanner() {
  const { t } = useTranslation()
  return (
    <section className={s.banner}>
      <span>
        <Store size={16} />
        {t('becomeMerchant')}
      </span>
      <h2>{t('sellTitle')}</h2>
      <p>{t('sellIntro')}</p>
    </section>
  )
}
