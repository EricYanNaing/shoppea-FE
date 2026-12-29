import { useLayoutEffect } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useSession } from '@/views/login/queries/useLogin'
import { readFilters } from '../utils/directory-helper'
import { getProductShops } from '../api/directoryApi'

export function useDirectory() {
  const [params, setParams] = useSearchParams()
  const { pathname } = useLocation()
  const session = useSession()

  useLayoutEffect(() => {
    document.documentElement.scrollTop = 0
  }, [pathname])
  const filters = readFilters(params)
  return {
    filters,
    filtered: !!(filters.keyword || filters.category),
    clear: () => setParams({}, { replace: true }),

    disabled: session.isPending,
  }
}
export function useProductShops() {
  return useQuery({
    queryKey: ['stores', 'list', { limit: 100 }],
    queryFn: getProductShops,
    select: (response) => new Map(response.data.map((shop) => [shop.id, shop])),
  })
}
