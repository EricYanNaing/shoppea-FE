import { Suspense, useLayoutEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useSession } from '@/views/login/queries/useLogin'

export function AccountLayout() {
  const { pathname, search } = useLocation()
  const session = useSession()
  const { t } = useTranslation()
  useLayoutEffect(() => {
    document.documentElement.scrollTop = 0
  }, [pathname])
  if (session.isPending) return <progress aria-label={t('loading')} />
  if (session.isError)
    return (
      <p role="alert">
        {t('failed')} <button onClick={() => void session.refetch()}>{t('retry')}</button>
      </p>
    )
  if (!session.data) return <Navigate replace to="/login" state={{ returnTo: pathname + search }} />
  return (
    <Suspense fallback={<progress aria-label={t('loading')} />}>
      <Outlet key={session.data.id} context={session.data} />
    </Suspense>
  )
}
