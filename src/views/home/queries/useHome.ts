import { useQuery } from '@tanstack/react-query'
import { getCategories } from '../api/homeApi'
export function useCategories(kind: Parameters<typeof getCategories>[0]) {
  return useQuery({ queryKey: [kind, 'categories'], queryFn: () => getCategories(kind) })
}
