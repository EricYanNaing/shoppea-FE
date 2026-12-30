import { MobileMenu } from '@/views/home/components/mobile-menu'
import { Link, useOutletContext } from 'react-router-dom'
import { BookOpen, Package, ArrowLeft, MapPin, UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { User } from '@/views/login/types'
import { useDelivery } from '../../queries/useProfile'
import { formatAddress } from '../../utils/profile-helper'
import { ProfileForm } from '../../components/profile-form'
import s from './ProfilePage.module.scss'
export function ProfilePage() {
  const user = useOutletContext<User>()
  const { t } = useTranslation()
  const saved = useDelivery(user.id)
  const delivery = saved.data ?? { phone: '', address: null }
  if (saved.isError)
    return (
      <button className="secondary" onClick={() => void saved.refetch()}>
        {t('retry')}
      </button>
    )
  if (saved.isPending) return <progress aria-label={t('loading')} />
  return (
    <div data-account className={s.page}>
      <Link to="/" className="back">
        <ArrowLeft size={17} />
        {t('home')}
      </Link>
      <h1>{t('myProfile')}</h1>
      <div className={s.layout}>
        <aside>
          <div className={s.cover}>
            <div>
              {user.name
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((word) => Array.from(word)[0])
                .join('')
                .toUpperCase()}
            </div>
          </div>
          <div className={s.info}>
            <h2>{user.name}</h2>
            <p>{user.email}</p>
            <Link className={s.orders} to="/orders">
              <Package size={17} />
              {t('myOrders')}
            </Link>
            <Link className={s.orders} to="/profile/policies">
              <BookOpen size={17} />
              {t('legal.history')}
            </Link>
            <div>
              <UserRound size={18} />
              {delivery.phone || t('noPhone')}
            </div>
            <div>
              <MapPin size={18} />
              {delivery.address ? formatAddress(delivery.address) : t('noAddress')}
            </div>
          </div>
        </aside>
        <ProfileForm user={user} delivery={delivery} />
      </div>
      <MobileMenu />
    </div>
  )
}
