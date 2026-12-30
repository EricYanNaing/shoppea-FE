import { Suspense } from 'react'
import { Link, Outlet, Navigate, useLocation } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSession } from '@/views/login/queries/useLogin'
import { mock } from '@/configs/environment'
export function AuthLayout() {
  const { t } = useTranslation()
  const { data: user, isPending } = useSession()
  const { state } = useLocation()
  const destination =
    typeof state?.returnTo === 'string' &&
    /^\/(products|shops|profile|cart|checkout|orders)(?:[/?]|$)/.test(state.returnTo)
      ? state.returnTo
      : '/'
  const back = /^\/(profile|cart|checkout|orders)/.test(destination) ? '/' : destination
  if (user) return <Navigate to={destination} state={{ selection: state?.selection }} replace />
  return (
    <section className="auth">
      <Link to={back} state={{ selection: state?.selection }} className="back">
        <ArrowLeft size={16} />
        {t(
          back === '/'
            ? 'back'
            : back.startsWith('/shops/')
              ? 'viewShop'
              : back.startsWith('/shops')
                ? 'exploreShops'
                : back.startsWith('/products/')
                  ? 'detail'
                  : 'browse',
        )}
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
