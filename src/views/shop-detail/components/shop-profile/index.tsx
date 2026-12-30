import { MerchantContact } from '@/components/merchant-contact'
import { Link } from 'react-router-dom'
import { ArrowDown, Share2, ChevronRight, Tag } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import type { Shop } from '@/views/home/types'
import { shopPath } from '../../constants/shop-detail'
import { imageFallback } from '../../utils/shop-helper'
import s from './ShopProfile.module.scss'

export function ShopProfile({ shop, onBrowse }: { shop: Shop; onBrowse: () => void }) {
  const { t } = useTranslation()
  async function share() {
    const url = new URL(shopPath(shop.slug), window.location.origin).href
    try {
      if (navigator.share) await navigator.share({ title: shop.name, url })
      else {
        await navigator.clipboard.writeText(url)
        toast.success(t('shopCopied'))
      }
    } catch (error) {
      if (!(error instanceof Error && error.name === 'AbortError')) toast.error(t('failed'))
    }
  }
  return (
    <section>
      <div className={s.crumb}>
        <Link to="/">{t('home')}</Link>
        <ChevronRight size={13} />
        <Link to="/#shops">{t('shops')}</Link>
        <ChevronRight size={13} />
        {shop.name}
      </div>
      <img
        className={s.cover}
        src={shop.bannerUrl || '/market.svg'}
        alt=""
        onError={imageFallback}
      />
      <div className={s.profile}>
        <img className={s.logo} src={shop.logoUrl || '/bag.svg'} alt="" onError={imageFallback} />
        <div className={s.info}>
          <h1>{shop.name}</h1>
          {shop.description && <p>{shop.description}</p>}
          {!!shop.categories.length && (
            <div className={s.tags}>
              <Tag size={15} />
              {shop.categories.map((c) => c.name).join('  ·  ')}
            </div>
          )}
        </div>
        <div className={s.actions}>
          <MerchantContact name={shop.name} contacts={shop.contacts} />
          <button onClick={onBrowse} aria-label={t('browse')}>
            <ArrowDown size={16} />
            <span>{t('browse')}</span>
          </button>
          <button onClick={share} aria-label={t('shareShop')} title={t('shareShop')}>
            <Share2 size={17} />
          </button>
        </div>
      </div>
    </section>
  )
}
