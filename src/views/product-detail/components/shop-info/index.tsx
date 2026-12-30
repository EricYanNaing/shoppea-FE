import { MerchantContact } from '@/components/merchant-contact'
import { shopPath } from '@/views/shop-detail/constants/shop-detail'
import { Link } from 'react-router-dom'
import { Store } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Shop } from '../../types'
import s from './ShopInfo.module.scss'
export function ShopInfo({ shop }: { shop: Shop }) {
  const { t } = useTranslation()
  return (
    <section className={s.shop}>
      {shop.logoUrl ? <img alt="" src={shop.logoUrl} /> : <Store />}
      <div>
        <h2>{shop.name}</h2>
        <p>{shop.description ?? shop.categories.map((c) => c.name).join(' · ')}</p>
      </div>
      <div className={s.actions}>
        <MerchantContact name={shop.name} contacts={shop.contacts} />
        <Link to={shopPath(shop.slug)}>
          <Store size={17} />
          {t('viewShop')}
        </Link>
      </div>
    </section>
  )
}
