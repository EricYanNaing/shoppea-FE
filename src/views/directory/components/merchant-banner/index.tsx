import { ArrowRight, Store } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { merchantUrl } from '../../constants/directory'
import { useMerchantAction } from '../../queries/useMerchantAction'
import s from './MerchantBanner.module.scss'
export function MerchantBanner() {
  const { t } = useTranslation()
  const action = useMerchantAction()
  return (
    <section className={s.banner}>
      <div>
        <span>
          <Store size={16} />
          {t('merchant')}
        </span>
        <h2>{t('sellTitle')}</h2>
        <p>{t('sellIntro')}</p>
      </div>
      <Link onClick={action} to={merchantUrl}>
        {t('becomeMerchant')} <ArrowRight size={18} />
      </Link>
    </section>
  )
}
