import { useCart } from '@/views/cart/queries/useCart'
import { Footer } from '@/components/footer'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { HomeSearch } from '@/views/home/components/home-search'
import { LanguageSwitcher } from '@/components/language-switcher'
import { useSession, useLogout } from '@/views/login/queries/useLogin'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'
import { ShoppingCart, LogOut, UserRound, ArrowLeft, Search } from 'lucide-react'
export function MainLayout() {
  const { data: user, isPending } = useSession()
  const { t } = useTranslation()
  const { count } = useCart()
  const logout = useLogout()
  const { pathname, state } = useLocation()
  const navigate = useNavigate()
  const store = pathname.startsWith('/shops/') || pathname === '/shops' || pathname === '/products'
  const account = pathname === '/profile' || pathname === '/cart' || pathname === '/checkout'
  const detail = pathname.startsWith('/products/')
  return (
    <>
      <header id="home" data-page={pathname} data-store={store} data-detail={detail}>
        <nav>
          {detail && (
            <button
              className="detail-back"
              aria-label={t('back')}
              onClick={() => (state?.fromCatalog ? navigate(-1) : navigate('/'))}
            >
              <ArrowLeft size={20} />
              {t('detail')}
            </button>
          )}
          <Link className="brand" to="/">
            <img src="/bag.svg" width="36" alt="" />
            Shoppea
          </Link>
          {(pathname === '/' || detail || store) && <HomeSearch />}
          {(detail || store) && (
            <Link
              className="detail-search"
              aria-label={t('submitSearch')}
              to="/"
              state={{ focusSearch: true }}
            >
              <Search size={20} />
            </Link>
          )}
          <LanguageSwitcher />
          {(pathname === '/' || detail || store || account) && (
            <Link to="/cart" aria-label={t('cart')} className="cart-link">
              <ShoppingCart size={20} />
              {count > 0 && <b>{count}</b>}
            </Link>
          )}
          {user ? (
            <>
              <Link
                className="account"
                to="/profile"
                aria-label={t('profile')}
                title={t('profile')}
              >
                <UserRound size={19} />
                <span>{user.name}</span>
              </Link>
              <button
                aria-label={t('logout')}
                title={t('logout')}
                disabled={logout.isPending}
                className="signout"
                onClick={() =>
                  logout.mutate(undefined, {
                    onSuccess: () => {
                      toast.success(t('signedOut'))
                      if (account) navigate('/', { replace: true })
                    },
                    onError: () => toast.error(t('failed')),
                  })
                }
              >
                <LogOut size={18} />
              </button>
            </>
          ) : !isPending && (pathname === '/' || detail || store) ? (
            <Link
              className="login"
              to="/login"
              state={{ returnTo: '/profile' }}
              aria-label={t('profile')}
              title={t('profile')}
            >
              <UserRound size={21} />
            </Link>
          ) : null}
        </nav>
      </header>
      <main key={pathname}>
        <Outlet />
      </main>
      {(pathname === '/' || detail || store || account) && <Footer />}
    </>
  )
}
