import { useCart } from '@/views/cart/queries/useCart'
import { House, LayoutGrid, Store, ShoppingBag, UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useSession } from '@/views/login/queries/useLogin'
import s from './MobileMenu.module.scss'
const sections = [
  ['home', House],
  ['categories', LayoutGrid],
  ['shops', Store],
] as const
export function MobileMenu() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const { count } = useCart()
  const awayFromHome = pathname !== '/'
  const [active, setActive] = useState('home')
  const session = useSession()
  const navigate = useNavigate()
  useEffect(() => {
    if (awayFromHome) return
    function update() {
      const current = sections
        .filter(
          ([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= 40,
        )
        .at(-1)
      const products = document.getElementById('products')
      setActive(
        products && products.getBoundingClientRect().top <= 40 ? 'home' : (current?.[0] ?? 'home'),
      )
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [awayFromHome])
  return (
    <nav className={s.menu} aria-label={t('home')}>
      {sections.map(([id, Icon]) => (
        <button
          key={id}
          aria-current={
            (pathname === '/cart' || pathname === '/profile' || pathname.startsWith('/orders')
              ? null
              : awayFromHome
                ? pathname === '/products'
                  ? 'categories'
                  : 'shops'
                : active) === id
              ? 'location'
              : undefined
          }
          onClick={() => {
            if (id === 'shops')
              return pathname === '/shops'
                ? document.getElementById('home')?.scrollIntoView?.()
                : navigate('/shops')
            if (id === 'categories' && pathname === '/products')
              return document.getElementById('home')?.scrollIntoView?.()
            if (awayFromHome) return navigate(id === 'home' ? '/' : '/#categories')
            document.getElementById(id)?.scrollIntoView?.()
          }}
        >
          <Icon />
          {t(id)}
        </button>
      ))}
      <button
        disabled={session.isPending}
        aria-current={pathname === '/cart' ? 'location' : undefined}
        onClick={() => navigate('/cart')}
      >
        <ShoppingBag />
        {count > 0 && <b className={s.badge}>{count}</b>}
        {t('cart')}
      </button>
      <button
        disabled={session.isPending}
        aria-current={
          pathname === '/profile' || pathname.startsWith('/orders') ? 'location' : undefined
        }
        onClick={() => navigate('/profile')}
      >
        <UserRound />
        <span>{session.data?.name ?? t('profile')}</span>
      </button>
    </nav>
  )
}
