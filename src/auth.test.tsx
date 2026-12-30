import { test, expect, afterEach } from 'vitest'
import { cleanup, render, screen, fireEvent, within } from '@testing-library/react'
import { languages } from './i18n'
import { App } from './App'
import { AppProviders } from './providers/AppProviders'
import { queryClient } from './configs/query-client'
import { currentUser } from './views/login/api/loginApi'
import { loginSchema } from './views/login/utils/login-validation'
import { registerSchema } from './views/register/utils/register-validation'
afterEach(() => {
  cleanup()
  queryClient.clear()
  sessionStorage.clear()
  document.cookie = 'shoppea_consent=; Max-Age=0; Path=/'
  localStorage.clear()
})
test('old merchant links only allow shopper registration, login and logout', async () => {
  window.history.pushState({}, '', '/register?role=merchant')
  render(
    <AppProviders>
      <App />
    </AppProviders>,
  )
  const email = 'customer@example.com'
  await screen.findByLabelText('Your name', {}, { timeout: 4000 })
  expect(screen.queryByRole('radio')).toBeNull()
  function fill(label: string, value: string) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } })
  }
  fill('Your name', 'Test User')
  fill('Email address', email)
  fill('Password', 'demo123')
  fill('Confirm password', 'demo123')
  fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
  await screen.findByRole('alert')
  fireEvent.click(screen.getByRole('checkbox'))
  fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
  await screen.findByText('Welcome back')
  expect((screen.getByLabelText('Email address') as HTMLInputElement).value).toBe(email)
  fill('Password', 'demo123')
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
  await screen.findByText('Test User')
  expect((await currentUser())?.role).toBe('CUSTOMER')
  const trigger = screen.getByRole('button', { name: 'Log out' })
  // jsdom does not implement the native dialog methods.
  const dialog = document.querySelector('dialog')!
  dialog.showModal = () => {
    dialog.open = true
  }
  dialog.close = () => {
    dialog.open = false
  }
  fireEvent.click(trigger)
  const modal = screen.getByRole('dialog', { name: 'Log out of Shoppea?' })
  fireEvent.click(within(modal).getByRole('button', { name: 'Cancel' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect((await currentUser())?.role).toBe('CUSTOMER')
  fireEvent.click(trigger)
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Log out' }))
  await screen.findByRole('link', { name: 'Profile' })
  expect(await currentUser()).toBeNull()
})
test.each([
  ['', 'passwordRequired'],
  ['short', 'invalidPassword'],
  ['ก'.repeat(25), 'passwordTooLong'],
  ['က'.repeat(25), 'passwordTooLong'],
  ['abcdef', undefined],
  ['က'.repeat(24), undefined],
] as const)('validates password length for login and registration (%s)', (password, error) => {
  const input = {
    email: 'a@example.com',
    password,
    confirmPassword: password,
    name: 'Alex',
  }
  for (const schema of [loginSchema, registerSchema]) {
    const result = schema.safeParse(input)
    expect(result.success).toBe(error === undefined)
    expect(result.error?.issues[0]?.message).toBe(error)
  }
})
test('rejects mismatched passwords and unsupported roles', () => {
  const input = {
    name: 'Alex',
    email: 'a@example.com',
    password: 'abcdef',
    confirmPassword: 'abcdef',
  }
  expect(registerSchema.safeParse({ ...input, confirmPassword: 'different' }).success).toBe(false)
  expect(registerSchema.safeParse({ ...input, role: 'MERCHANT' }).success).toBe(false)
  expect(registerSchema.safeParse({ ...input, role: 'ADMIN' }).success).toBe(false)
})
test('switches auth labels and keeps the selected language with consent', async () => {
  document.cookie = 'shoppea_consent=all; Path=/'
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
    fireEvent.click(select)
    fireEvent.click(screen.getByRole('option', { name: languages[lang as keyof typeof languages] }))
    await screen.findByText(title)
    expect(document.documentElement.lang).toBe(lang)
    expect(localStorage.getItem('language')).toBe(lang)
  }
})
test.each(['profile', 'cart'])(
  'public Home only opens login on guest %s action',
  async (action) => {
    window.history.pushState({}, '', '/')
    render(
      <AppProviders>
        <App />
      </AppProviders>,
    )
    await screen.findByText('Studio Headphones')
    const profile = await screen.findByRole('link', { name: 'Profile' })
    expect(window.location.pathname).toBe('/')
    expect(screen.queryByText('Create account')).toBeNull()
    fireEvent.click(
      action === 'profile' ? profile : screen.getByRole('button', { name: /Add to cart · Studio/ }),
    )
    await screen.findByText('Welcome back')
    expect(window.location.pathname).toBe('/login')
  },
)
test('signed-in cart click stays on Home without claiming a purchase', async () => {
  window.history.pushState({}, '', '/')
  queryClient.setQueryData(['auth', 'me'], { id: 'demo', name: 'Alex', role: 'CUSTOMER' })
  render(
    <AppProviders>
      <App />
    </AppProviders>,
  )
  fireEvent.click(await screen.findByRole('button', { name: /Add to cart · Studio/ }))
  await screen.findByText('Added to cart.')
  expect(window.location.pathname).toBe('/')
})

test('language picker supports keyboard selection, cancellation and outside taps', async () => {
  window.history.pushState({}, '', '/')
  render(
    <AppProviders>
      <App />
    </AppProviders>,
  )
  const trigger = screen.getByRole('combobox')
  const press = (key: string) => fireEvent.keyDown(trigger, { key })
  trigger.focus()
  press('Enter')
  const selected = screen.getByRole('option', { selected: true })
  expect(selected.textContent).toContain('English')
  press('ArrowDown')
  expect(trigger.getAttribute('aria-activedescendant')).toBe(
    screen.getByRole('option', { name: 'မြန်မာ' }).id,
  )
  press('Escape')
  expect(screen.queryByRole('listbox')).toBeNull()
  expect(document.documentElement.lang).toBe('en')
  press('End')
  press('Enter')
  expect(document.documentElement.lang).toBe('th')
  expect(document.activeElement).toBe(trigger)
  press('Home')
  press(' ')
  expect(document.documentElement.lang).toBe('en')
  fireEvent.click(trigger)
  fireEvent.pointerDown(document.body, { pointerType: 'touch' })
  expect(trigger.getAttribute('aria-expanded')).toBe('false')
})

test('optional language storage can be enabled and revoked from the footer', async () => {
  window.history.pushState({}, '', '/')
  const view = render(
    <AppProviders>
      <App />
    </AppProviders>,
  )
  const footer = within(await screen.findByRole('contentinfo'))
  expect(localStorage.getItem('language')).toBeNull()
  fireEvent.click(screen.getByText('Accept all'))
  expect(localStorage.getItem('language')).toBe('en')
  expect(screen.queryByText('Essential only')).toBeNull()
  fireEvent.click(footer.getByRole('button', { name: 'Cookie preferences' }))
  fireEvent.click(screen.getByText('Essential only'))
  expect(localStorage.getItem('language')).toBeNull()
  view.unmount()
  render(
    <AppProviders>
      <App />
    </AppProviders>,
  )
  await screen.findByRole('contentinfo')
  expect(screen.queryByText('Accept all')).toBeNull()
})
