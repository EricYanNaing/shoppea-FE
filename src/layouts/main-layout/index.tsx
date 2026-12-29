import { Footer } from '@/components/footer'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { HomeSearch } from '@/views/home/components/home-search'
import { LanguageSwitcher } from '@/components/language-switcher'
import { useSession, useLogout } from '@/views/login/queries/useLogin'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'
import { LogOut, UserRound } from 'lucide-react'
export function MainLayout() {
  const { data: user, isPending } = useSession()
  const { t } = useTranslation()
  const logout = useLogout()
  const { pathname } = useLocation()
  return (
    <>
      <header id="home">
        <nav>
          <Link className="brand" to="/">
            <img src="/bag.svg" width="36" alt="" />
            Shoppea
          </Link>
          {pathname === '/' && <HomeSearch />}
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
            <Link className="login" to="/login" aria-label={t('profile')} title={t('profile')}>
              <UserRound size={21} />
            </Link>
          ) : null}
        </nav>
      </header>
      <main key={pathname}>
        <Outlet />
      </main>
      {pathname === '/' && <Footer />}
    </>
  )
}
