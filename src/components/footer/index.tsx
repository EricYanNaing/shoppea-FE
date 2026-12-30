import { policyIds } from '@/views/policies/constants/policies'
import { Link } from 'react-router-dom'
import { ArrowUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import s from './Footer.module.scss'

export function Footer({ onCookies }: { onCookies: () => void }) {
  const { t } = useTranslation()
  return (
    <footer className={s.footer}>
      <div className={s.inner}>
        <a className="brand" href="#home">
          Shoppea
        </a>
        <div className={s.links}>
          <Link to="/#categories">{t('categories')}</Link>
          <Link to="/shops">{t('shops')}</Link>
          <Link to="/products">{t('results')}</Link>
        </div>
        <a className={s.top} href="#home">
          {t('backToTop')}
          <ArrowUp size={16} />
        </a>
        <div className={s.policies}>
          <strong>{t('legal.title')}</strong>
          {policyIds.map((id) => (
            <Link key={id} to={'/policies/' + id}>
              {t('legal.' + id)}
            </Link>
          ))}
        </div>
        <small>
          © {new Date().getFullYear()} Shoppea
          <button onClick={onCookies}>{t('cookieSettings')}</button>
        </small>
      </div>
    </footer>
  )
}
