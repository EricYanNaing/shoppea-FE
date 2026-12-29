import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LoginForm } from '../../components/login-form'
import s from './LoginPage.module.scss'
export function LoginPage() {
  const { t } = useTranslation()
  return (
    <>
      <h1 className={s.title}>{t('welcome')}</h1>
      <LoginForm />
      <p>
        {t('new')} <Link to="/register">{t('register')}</Link>
      </p>
    </>
  )
}
