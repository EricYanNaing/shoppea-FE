import { afterEach, expect, test, vi } from 'vitest'
import { client } from '@/configs/axios'
import { login, currentUser, CustomerOnlyError, loginErrorKey } from './loginApi'
import { registerAccount } from '@/views/register/api/registerApi'

vi.mock('@/configs/environment', () => ({ mock: false, apiBase: '/api/v1' }))
afterEach(() => {
  vi.restoreAllMocks()
})

test('distinguishes origin errors from incorrect credentials', () => {
  expect(loginErrorKey({ isAxiosError: true, response: { status: 403 } })).toBe('loginBlocked')
  expect(
    loginErrorKey({
      isAxiosError: true,
      response: { status: 401, data: { error: { code: 'INVALID_CREDENTIALS' } } },
    }),
  ).toBe('badLogin')
  expect(loginErrorKey({ isAxiosError: true })).toBe('failed')
})
const credentials = { email: 'test@example.com', password: 'demo123' }
const merchant = { role: 'MERCHANT' }
test.each(['MERCHANT', 'ADMIN'])('rejects %s login and closes the issued session', async (role) => {
  const post = vi
    .spyOn(client, 'post')
    .mockResolvedValueOnce({ data: { data: { user: { role } } } })
    .mockResolvedValueOnce({})
  await expect(login(credentials)).rejects.toBeInstanceOf(CustomerOnlyError)
  expect(post).toHaveBeenLastCalledWith('/auth/logout')
})
test('ignores merchant sessions from both lookup and refresh', async () => {
  vi.spyOn(client, 'get')
    .mockResolvedValueOnce({ data: { data: merchant } })
    .mockRejectedValueOnce({ isAxiosError: true, response: { status: 401 } })
  const post = vi
    .spyOn(client, 'post')
    .mockResolvedValueOnce({ data: { data: { user: merchant } } })
  expect(await currentUser()).toBeNull()
  expect(await currentUser()).toBeNull()
  expect(post).toHaveBeenCalledWith('/auth/refresh')
})
test('registration sends only shopper form fields', async () => {
  const post = vi
    .spyOn(client, 'post')
    .mockResolvedValueOnce({ data: { data: { role: 'CUSTOMER' } } })
  const input = {
    ...credentials,
    code: '123456',
    policy: {
      version: '1.0',
      language: 'en',
      accepted: true,
      adult: true,
      privacyAcknowledged: true,
    } as const,
    name: 'Test',
    confirmPassword: credentials.password,
  }
  const withRole = { ...input, role: 'MERCHANT' }
  await registerAccount(withRole)
  expect(post).toHaveBeenCalledWith('/auth/register', input)
})
