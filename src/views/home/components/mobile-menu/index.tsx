import { House, LayoutGrid, Store, ShoppingCart, UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession } from '@/views/login/queries/useLogin'
import s from './MobileMenu.module.scss'
const sections = [
  ['home', House],
  ['categories', LayoutGrid],
  ['shops', Store],
] as const
export function MobileMenu({ onCart }: { onCart: () => void }) {
  const { t } = useTranslation()
  const [active, setActive] = useState('home')
  const session = useSession()
  const navigate = useNavigate()
  useEffect(() => {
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
  }, [])
  return (
    <nav className={s.menu} aria-label={t('home')}>
      {sections.map(([id, Icon]) => (
        <button
          key={id}
          aria-current={active === id ? 'location' : undefined}
          onClick={() => document.getElementById(id)?.scrollIntoView?.()}
        >
          <Icon />
          {t(id)}
        </button>
      ))}
      <button disabled={session.isPending} onClick={onCart}>
        <ShoppingCart />
        {t('cart')}
      </button>
      <button
        disabled={session.isPending}
        onClick={() =>
          session.data ? document.getElementById('home')?.scrollIntoView?.() : navigate('/login')
        }
      >
        <UserRound />
        <span>{session.data?.name ?? t('profile')}</span>
      </button>
    </nav>
  )
}
