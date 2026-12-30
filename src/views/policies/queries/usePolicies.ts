import { useQuery } from '@tanstack/react-query'
import { getPolicyHistory } from '../api/policyApi'
export function usePolicyHistory(userId: string, page: number) {
  return useQuery({
    queryKey: ['policies', userId, page],
    queryFn: () => getPolicyHistory(page),
    staleTime: 0,
  })
}
