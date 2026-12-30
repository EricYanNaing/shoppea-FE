import { afterEach, expect, test, vi } from 'vitest'
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react'
import { AppProviders } from '@/providers/AppProviders'
import { queryClient } from '@/configs/query-client'
import { client } from '@/configs/axios'
import { RegisterForm } from '@/views/register/components/register-form'
import { ProfileForm } from '@/views/profile/components/profile-form'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import '@/i18n'

vi.mock('@/configs/environment', () => ({ mock: false, apiBase: '/api/v1' }))
afterEach(() => {
  cleanup()
  queryClient.clear()
  vi.restoreAllMocks()
})
const email = 'test@example.com'
const password = 'examplePassword'
function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}
async function send() {
  expect(screen.queryByText(/spam or junk folder/)).toBeNull()
  fill('Email address', email)
  fireEvent.click(screen.getByRole('button', { name: 'Send code' }))
  const field = await screen.findByLabelText('Verification code')
  expect(screen.getByText(/spam or junk folder/).closest('[role="status"]')?.id).toBe(
    field.getAttribute('aria-describedby'),
  )
  expect(field.getAttribute('autocomplete')).toBe('one-time-code')
  fill('Verification code', '012 345')
  expect(screen.getByRole('button', { name: /Resend in/ }).hasAttribute('disabled')).toBe(true)
}
test('sends a code, then submits the reset with leading zero intact', async () => {
  const post = vi.spyOn(client, 'post').mockResolvedValue({ data: {} })
  render(
    <AppProviders>
      <ForgotPasswordPage />
    </AppProviders>,
  )
  await send()
  expect(post).toHaveBeenCalledWith('/auth/forgot-password', { email, language: 'en' })
  fill('Password', password)
  fill('Confirm password', password)
  fireEvent.click(screen.getByText('Save new password'))
  await waitFor(() =>
    expect(post).toHaveBeenCalledWith('/auth/reset-password', {
      email,
      password,
      confirmPassword: password,
      code: '012345',
    }),
  )
})
test('registration cannot reuse a code after editing the address', async () => {
  const post = vi.spyOn(client, 'post').mockResolvedValue({ data: {} })
  render(
    <AppProviders>
      <RegisterForm />
    </AppProviders>,
  )
  await send()
  expect(post).toHaveBeenCalledWith('/auth/registration-code', { email, language: 'en' })
  fill('Email address', 'other@example.com')
  expect(screen.queryByLabelText('Verification code')).toBeNull()
  expect(screen.queryByText(/spam or junk folder/)).toBeNull()
})
test('profile verifies the destination with the current password before saving', async () => {
  const post = vi.spyOn(client, 'post').mockResolvedValue({ data: {} })
  const patch = vi.spyOn(client, 'patch').mockResolvedValue({ data: { data: { email } } })
  render(
    <AppProviders>
      <ProfileForm
        user={{ id: '1', role: 'CUSTOMER', name: 'Test', email: 'old@example.com' }}
        delivery={{ phone: '', address: null }}
      />
    </AppProviders>,
  )
  fill('Email address', email)
  fill('Current password', password)
  await send()
  expect(post).toHaveBeenCalledWith('/auth/email-change-code', {
    email,
    language: 'en',
    currentPassword: password,
  })
  fireEvent.submit(screen.getByLabelText('Verification code').closest('form')!)
  await waitFor(() =>
    expect(patch).toHaveBeenCalledWith(
      '/users/me',
      expect.objectContaining({ email, currentPassword: password, code: '012345' }),
    ),
  )
})
