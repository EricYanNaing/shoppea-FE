import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useNearView } from '@/hooks/useNearView'

type Props = {
  horizontal?: boolean
  query: {
    hasNextPage: boolean
    isFetching: boolean
    isFetchingNextPage: boolean
    isFetchNextPageError: boolean
    fetchNextPage: (options: { cancelRefetch: false }) => Promise<unknown>
  }
}
export function PageBoundary({ horizontal = false, query }: Props) {
  const { t } = useTranslation()
  const { hasNextPage, isFetching, isFetchNextPageError, isFetchingNextPage, fetchNextPage } = query
  if (!hasNextPage) return null
  if (isFetchNextPageError)
    return (
      <button className="secondary" onClick={() => void fetchNextPage({ cancelRefetch: false })}>
        {t('retry')}
      </button>
    )
  if (isFetching) return isFetchingNextPage ? <progress aria-label={t('loading')} /> : null
  return <Trigger horizontal={horizontal} fetchNextPage={fetchNextPage} />
}
function Trigger({
  horizontal,
  fetchNextPage,
}: {
  horizontal: boolean
  fetchNextPage: Props['query']['fetchNextPage']
}) {
  const { ref, near } = useNearView<HTMLDivElement>(horizontal)
  useEffect(() => {
    if (near) void fetchNextPage({ cancelRefetch: false })
  }, [near, fetchNextPage])
  return <div ref={ref} style={{ width: 1, height: 1 }} aria-hidden="true" />
}
