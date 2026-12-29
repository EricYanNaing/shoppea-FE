import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { currentUser, login, logout } from '../api/loginApi'
import { sessionKey } from '../constants/login'
export function useSession() {
  return useQuery({ queryKey: sessionKey, queryFn: currentUser, retry: false })
}
export function useLogin() {
  const cache = useQueryClient()
  return useMutation({
    mutationFn: login,
    onSuccess: async (user) => {
      await cache.cancelQueries({ queryKey: sessionKey })
      cache.setQueryData(sessionKey, user)
    },
  })
}
export function useLogout() {
  const cache = useQueryClient()
  return useMutation({
    mutationFn: logout,
    onSuccess: async () => {
      await cache.cancelQueries({ queryKey: sessionKey })
      cache.setQueryData(sessionKey, null)
    },
  })
}
