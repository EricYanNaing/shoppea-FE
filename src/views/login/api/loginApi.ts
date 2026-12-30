import { client } from '@/configs/axios'
import { mock } from '@/configs/environment'
import { isAxiosError } from 'axios'
import type { User, Credentials, ResponseData } from '../types'
type LoginResponse = ResponseData<{ user: User }>
export class CustomerOnlyError extends Error {}

export function loginErrorKey(error: unknown) {
  if (error instanceof CustomerOnlyError) return 'customerOnly'
  if (isAxiosError(error)) {
    if (error.response?.status === 403) return 'loginBlocked'
    const code = error.response?.data?.error?.code
    if (code === 'INVALID_CREDENTIALS' || code === 'USER_NOT_FOUND') return 'badLogin'
  }
  return error instanceof Error && error.message === 'badLogin' ? 'badLogin' : 'failed'
}

export async function login(input: Credentials) {
  const user = mock
    ? (await import('@/utils/mock-auth')).loginDemo(input).data.user
    : (await client.post<LoginResponse>('/auth/login', input)).data.data.user
  if (user.role !== 'CUSTOMER') {
    // The shared login endpoint has already issued a session.
    await logout()
    throw new CustomerOnlyError()
  }
  return user
}
const expired = (error: unknown) => isAxiosError(error) && error.response?.status === 401
let refreshing: Promise<User> | undefined
function refresh() {
  return (refreshing ??= client
    .post<LoginResponse>('/auth/refresh')
    .then((res) => res.data.data.user)
    .finally(() => {
      refreshing = undefined
    }))
}
export async function currentUser() {
  const user = await readSession()
  if (user?.role === 'CUSTOMER') return user
  if (mock && user) (await import('@/utils/mock-auth')).logoutDemo()
  return null
}

async function readSession() {
  if (mock) return (await import('@/utils/mock-auth')).currentDemo()
  try {
    return (await client.get<ResponseData<User>>('/auth/me')).data.data
  } catch (error) {
    if (!expired(error)) throw error
    try {
      return await refresh()
    } catch (err) {
      if (expired(err)) return null
      throw err
    }
  }
}
export async function logout() {
  if (mock) return (await import('@/utils/mock-auth')).logoutDemo()
  try {
    await client.post('/auth/logout')
  } catch (error) {
    if (!expired(error)) throw error
    try {
      await refresh()
    } catch (err) {
      if (expired(err)) return
      throw err
    }
    await client.post('/auth/logout')
  }
}
