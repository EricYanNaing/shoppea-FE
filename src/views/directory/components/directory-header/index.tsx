import { ChevronRight, Search, Store, ShoppingBag, X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Slider } from '@/components/slider'
import { useCategories } from '@/views/home/queries/useHome'
import type { DirectoryKind } from '../../types'
import s from './DirectoryHeader.module.scss'

export function DirectoryHeader({ kind, total }: { kind: DirectoryKind; total?: number }) {
  const { t } = useTranslation()
  const stores = kind === 'stores'
  const Icon = stores ? Store : ShoppingBag
  const [params, setParams] = useSearchParams()
  const keyword = params.get('keyword') ?? ''
  const category = params.get('category') ?? ''
  const categories = useCategories(kind)
  const label = t(stores ? 'searchShops' : 'searchProducts')
  function update(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  return (
    <div className={s.intro}>
      <div className={s.crumb}>
        <Link to="/">{t('home')}</Link>
        <ChevronRight size={13} />
        {t(stores ? 'shops' : 'results')}
      </div>
      <div className={s.badge}>
        <Icon size={15} />
        {t(stores ? 'shopDirectory' : 'productDirectory')}{' '}
        {total !== undefined && <strong>• {total}</strong>}
      </div>
      <h1>{t(stores ? 'discoverStores' : 'discoverProducts')}</h1>
      <p>{t(stores ? 'shopsIntro' : 'productsIntro')}</p>
      <div className={s.panel}>
        <div className={s.search}>
          <Search size={19} />
          <input
            type="search"
            maxLength={191}
            aria-label={label}
            placeholder={label}
            value={keyword}
            onChange={(e) => update('keyword', e.target.value)}
          />
          {keyword && (
            <button aria-label={t('clear')} onClick={() => update('keyword', '')}>
              <X size={18} />
            </button>
          )}
        </div>
        {categories.isError ? (
          <button onClick={() => void categories.refetch()}>{t('retry')}</button>
        ) : (
          <Slider compact label={t(stores ? 'shopCategories' : 'productCategories')}>
            {[{ name: t('all'), slug: '' }, ...(categories.data ?? [])].map((c) => (
              <button
                key={c.slug}
                className={s.chip}
                aria-pressed={category === c.slug}
                onClick={() => update('category', c.slug)}
              >
                {c.name}
              </button>
            ))}
          </Slider>
        )}
      </div>
    </div>
  )
}
