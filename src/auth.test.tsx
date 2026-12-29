import { test, expect, afterEach } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import './i18n'
import { App } from './App'
import { AppProviders } from './providers/AppProviders'
import { queryClient } from './configs/query-client'
import { currentUser } from './views/login/api/loginApi'
import { registerSchema } from './views/register/utils/register-validation'
afterEach(() => {
  cleanup()
  queryClient.clear()
  sessionStorage.clear()
})
test.each(['CUSTOMER', 'MERCHANT'])('register, sign in and sign out as %s', async (role) => {
  window.history.pushState({}, '', '/register')
  render(
    <AppProviders>
      <App />
    </AppProviders>,
  )
  const email = role + '@example.com'
  fireEvent.click(await screen.findByLabelText(role === 'CUSTOMER' ? 'Shopper' : 'Merchant'))
  function fill(label: string, value: string) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } })
  }
  fill('Your name', 'Test User')
  fill('Email address', email)
  fill('Password', 'demo123')
  fill('Confirm password', 'demo123')
  fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
  await screen.findByText('Welcome back')
  expect((screen.getByLabelText('Email address') as HTMLInputElement).value).toBe(email)
  fill('Password', 'demo123')
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
  await screen.findByText('Test User')
  expect((await currentUser())?.role).toBe(role)
  fireEvent.click(screen.getByRole('button', { name: 'Log out' }))
  await screen.findByText('Log in')
  expect(await currentUser()).toBeNull()
})
test('rejects mismatched passwords and unsupported roles', () => {
  const input = {
    name: 'Alex',
    email: 'a@example.com',
    password: 'abcdef',
    confirmPassword: 'abcdef',
    role: 'CUSTOMER',
  }
  expect(registerSchema.safeParse({ ...input, confirmPassword: 'different' }).success).toBe(false)
  expect(registerSchema.safeParse({ ...input, role: 'ADMIN' }).success).toBe(false)
})
test('switches auth labels and keeps the selected language', async () => {
  window.history.pushState({}, '', '/login')
  render(
    <AppProviders>
      <App />
    </AppProviders>,
  )
  await screen.findByText('Welcome back')
  const select = screen.getByRole('combobox')
  for (const [lang, title] of [
    ['my', 'ပြန်လည်ကြိုဆိုပါတယ်'],
    ['th', 'ยินดีต้อนรับกลับมา'],
    ['en', 'Welcome back'],
  ]) {
    fireEvent.change(select, { target: { value: lang } })
    await screen.findByText(title)
    expect(document.documentElement.lang).toBe(lang)
    expect(localStorage.getItem('language')).toBe(lang)
  }
})
