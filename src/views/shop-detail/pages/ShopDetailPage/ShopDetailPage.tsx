import { useLayoutEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useShop } from '@/views/home/queries/useHome'
import { ShopCatalog } from '../../components/shop-catalog'
import s from './ShopDetailPage.module.scss'
export function ShopDetailPage() {
  const { storeSlug = '' } = useParams()
  const { t } = useTranslation()
  const shop = useShop(storeSlug)
  useLayoutEffect(() => {
    document.documentElement.scrollTop = 0
  }, [storeSlug])
  if (shop.isPending)
    return (
      <div className={s.state}>
        <progress aria-label={t('loading')} />
      </div>
    )
  if (!shop.data)
    return (
      <div className={s.state}>
        <h1>{t('unavailableShop')}</h1>
        <button onClick={() => void shop.refetch()}>{t('retry')}</button>
        <Link to="/#shops">{t('exploreShops')}</Link>
      </div>
    )
  return <ShopCatalog shop={shop.data.data} />
}
