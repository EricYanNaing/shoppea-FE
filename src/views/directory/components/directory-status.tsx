import { CircleCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageBoundary } from '@/views/home/components/PageBoundary'
import type { useCatalogProducts, useCatalogShops } from '@/views/home/queries/useHome'
import s from '../Directory.module.scss'
type Props = {
  query: ReturnType<typeof useCatalogShops | typeof useCatalogProducts>
  count: number
  filtered: boolean
  clear: () => void
  stores?: boolean
}
export function DirectoryStatus({ query, count, filtered, clear, stores }: Props) {
  const { t } = useTranslation()
  if (query.isPending) return <progress aria-label={t('loading')} />
  if (query.isLoadingError)
    return (
      <p role="alert" className={s.status}>
        {t('failed')} <button onClick={() => void query.refetch()}>{t('retry')}</button>
      </p>
    )
  if (!count)
    return (
      <p role="status" className={s.status}>
        {t(stores ? 'noShops' : 'noProducts')}{' '}
        {filtered && <button onClick={clear}>{t('reset')}</button>}
      </p>
    )
  if (query.hasNextPage) return <PageBoundary key={count} query={query} />
  return (
    <p role="status" className={s.status}>
      <CircleCheck size={18} />
      {t(filtered ? 'allMatches' : stores ? 'allShopsSeen' : 'allProducts', { count })}
    </p>
  )
}
