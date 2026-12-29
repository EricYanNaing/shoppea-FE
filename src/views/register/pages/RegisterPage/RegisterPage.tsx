import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { RegisterForm } from '../../components/register-form'
import s from './RegisterPage.module.scss'
export function RegisterPage() {
  const { t } = useTranslation()
  return (
    <>
      <h1 className={s.title}>{t('join')}</h1>
      <RegisterForm />
      <p>
        {t('existing')} <Link to="/login">{t('login')}</Link>
      </p>
    </>
  )
}
