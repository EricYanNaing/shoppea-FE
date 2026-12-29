import { Link, Outlet, useLocation } from 'react-router-dom'
import { LanguageSwitcher } from '@/components/language-switcher'
import { useSession, useLogout } from '@/views/login/queries/useLogin'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'
import { LogOut } from 'lucide-react'
export function MainLayout() {
  const { data: user, isPending } = useSession()
  const { t } = useTranslation()
  const logout = useLogout()
  const { pathname } = useLocation()
  return (
    <>
      <header>
        <nav>
          <Link className="brand" to="/">
            <img src="/bag.svg" width="36" alt="" />
            Shoppea
          </Link>
          <LanguageSwitcher />
          {user ? (
            <button
              aria-label={t('logout')}
              title={t('logout')}
              disabled={logout.isPending}
              className="account"
              onClick={() =>
                logout.mutate(undefined, {
                  onSuccess: () => toast.success(t('signedOut')),
                  onError: () => toast.error(t('failed')),
                })
              }
            >
              <span>{user.name}</span>
              <LogOut size={18} />
            </button>
          ) : !isPending && pathname === '/' ? (
            <Link className="login" to="/login">
              {t('login')}
            </Link>
          ) : null}
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  )
}
