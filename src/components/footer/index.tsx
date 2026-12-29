import { Link } from 'react-router-dom'
import { ArrowUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import s from './Footer.module.scss'

export function Footer() {
  const { t } = useTranslation()
  return (
    <footer className={s.footer}>
      <div className={s.inner}>
        <a className="brand" href="#home">
          <img src="/bag.svg" width="30" alt="" />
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
        <small>© {new Date().getFullYear()} Shoppea</small>
      </div>
    </footer>
  )
}
