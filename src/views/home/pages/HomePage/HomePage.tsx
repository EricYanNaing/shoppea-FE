import { Link } from 'react-router-dom'
import { ArrowRight, Store } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSession } from '@/views/login/queries/useLogin'
import s from './HomePage.module.scss'
export function HomePage() {
  const { t } = useTranslation()
  const { data: user, isPending } = useSession()
  return (
    <section className={s.hero}>
      <div>
        <h1>
          {t('title')}
          <br />
          <em>{t('accent')}</em>
        </h1>
        <p>{user ? t('soon') : t('intro')}</p>
        {!user && !isPending && (
          <div className={s.actions}>
            <Link className="primary" to="/register">
              {t('register')}
              <ArrowRight size={19} />
            </Link>
            <Link className="secondary" to="/register?role=merchant">
              <Store size={18} />
              {t('sell')}
            </Link>
          </div>
        )}
      </div>
      <img src="/market.svg" alt="" />
    </section>
  )
}
