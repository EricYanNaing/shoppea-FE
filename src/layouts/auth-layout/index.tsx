import { Suspense } from 'react'
import { Link, Outlet, Navigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSession } from '@/views/login/queries/useLogin'
import { mock } from '@/configs/environment'
export function AuthLayout() {
  const { t } = useTranslation()
  const { data: user, isPending } = useSession()
  if (user) return <Navigate to="/" replace />
  return (
    <section className="auth">
      <Link to="/" className="back">
        <ArrowLeft size={16} />
        {t('back')}
      </Link>
      {isPending ? (
        <progress />
      ) : (
        <Suspense fallback={<progress />}>
          <Outlet />
        </Suspense>
      )}
      {mock && <small>{t('demo')}</small>}
    </section>
  )
}
