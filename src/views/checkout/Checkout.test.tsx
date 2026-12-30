import { afterEach, test, expect, vi } from 'vitest'
import { cleanup, render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import '@/i18n'
import { App } from '@/App'
import { AppProviders } from '@/providers/AppProviders'
import { queryClient } from '@/configs/query-client'
import { loginDemo } from '@/utils/mock-auth'
import { readCart } from '@/views/cart/api/cartApi'
import { getDelivery } from '@/views/profile/api/profileApi'
afterEach(() => {
  cleanup()
  queryClient.clear()
  sessionStorage.clear()
  vi.restoreAllMocks()
})
function open(path: string) {
  window.history.replaceState({}, '', path)
  loginDemo({ email: 'alex@example.com', password: 'shoppea' })
  render(
    <AppProviders>
      <App />
    </AppProviders>,
  )
}
function fill(name: string, value: string) {
  fireEvent.change(screen.getByLabelText(name), { target: { value } })
}
async function click(name: string | RegExp) {
  fireEvent.click(await screen.findByRole('button', { name }, { timeout: 3000 }))
}
test('checkout requires contact and one address, retains unselected items and confirms a demo order', async () => {
  open('/')
  await click('Add to cart · Studio Headphones')
  await click('Add to cart · Classic Wristwatch')
  fireEvent.click(screen.getByRole('link', { name: 'Cart' }))
  await click('Increase quantity · Studio Headphones')
  await waitFor(() => expect(readCart('demo').find((x) => x.product.id === '0')?.quantity).toBe(2))
  fireEvent.click(screen.getByRole('checkbox', { name: /Classic Wristwatch/ }))
  await screen.findByText('Shopping cart (3)')
  await click('Checkout (2)')
  await screen.findByLabelText('Delivery instructions (optional)')
  fill('Delivery instructions (optional)', 'Ring bell')
  await click('Add delivery details')
  await screen.findByLabelText('Phone number', {}, { timeout: 3000 })
  fill('Phone number', '+66 123456789')
  fill('Street and house number', '1 Test Lane')
  fill('City or township', 'Bangkok')
  fill('Country', 'Thailand')
  await click('Save and return to checkout')
  await screen.findByText('1 Test Lane, Bangkok, Thailand')
  fireEvent.click(await screen.findByRole('link', { name: 'Edit' }))
  await screen.findByLabelText('Street and house number')
  fill('Street and house number', '2 Test Lane')
  await click('Save and return to checkout')
  await screen.findByText('2 Test Lane, Bangkok, Thailand')
  expect(screen.queryByText(/1 Test Lane/)).toBeNull()
  expect(getDelivery('demo').address?.street).toBe('2 Test Lane')
  await screen.findByDisplayValue('Ring bell')
  fireEvent.click(await screen.findByRole('radio', { name: /Express delivery/ }))
  expect(screen.getAllByText(/3,860/).length).toBeGreaterThan(0)
  await click('Place demo order')
  await screen.findByText('Please read and accept the policies to continue.')
  fireEvent.click(await screen.findByRole('checkbox'))
  await click('Place demo order')
  await screen.findByText('Demo order confirmed', {}, { timeout: 2500 })
  expect(readCart('demo').map((x) => x.product.id)).toEqual(['1'])
  expect(readCart('other')).toHaveLength(0)
}, 15000)
test('cart merges repeated additions, switches variants and enforces stock limits', async () => {
  open('/')
  await click('Add to cart · Studio Headphones')
  await click('Add to cart · Studio Headphones')
  expect(readCart('demo')).toHaveLength(1)
  fireEvent.click(screen.getByRole('link', { name: 'Cart' }))
  await click('Variant · Black')
  await click(/Silver · /)
  await screen.findByRole('checkbox', { name: 'Studio Headphones · Silver' })
  expect(readCart('demo')[0].quantity).toBe(2)
  await click('Increase quantity · Studio Headphones')
  await screen.findByText('Shopping cart (3)')
  await click('Increase quantity · Studio Headphones')
  await screen.findByText('Shopping cart (4)')
  expect(
    (
      screen.getByRole('button', {
        name: 'Increase quantity · Studio Headphones',
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(true)
  // jsdom lacks native dialog methods.
  const dialogs = document.querySelectorAll('dialog')
  for (const dialog of dialogs) {
    dialog.showModal = () => {
      dialog.open = true
    }
    dialog.close = () => {
      dialog.open = false
      dialog.dispatchEvent(new Event('close'))
    }
  }
  for (const label of ['Remove · Studio Headphones', 'Empty cart']) {
    await click(label)
    const modal = screen.getByRole('dialog', {
      name: label === 'Empty cart' ? 'Empty your cart?' : 'Remove from cart?',
    })
    expect(modal.textContent).toContain('Studio Headphones (Silver) × 4')
    fireEvent.click(within(modal).getByRole('button', { name: 'Cancel' }))
    expect(readCart('demo')[0].quantity).toBe(4)
  }
  await click('Clear selected')
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Remove' }))
  await screen.findByText('Your cart is empty')
})
test('each shop has a distinct receipt and QR, also accessible after reloading and from My orders', async () => {
  open('/')
  await click('Add to cart · Studio Headphones')
  await click('Add to cart · Classic Wristwatch')
  fireEvent.click(screen.getByRole('link', { name: 'Cart' }))
  await click('Checkout (2)')
  await click('Add delivery details')
  await screen.findByLabelText('Phone number')
  fill('Phone number', '+66 123456789')
  fill('Street and house number', '2 Test Lane')
  fill('City or township', 'Bangkok')
  fill('Country', 'Thailand')
  await click('Save and return to checkout')
  fireEvent.click(await screen.findByRole('checkbox'))
  await click('Place demo order')
  await screen.findByText('Demo order confirmed')
  const confirmation = window.location.pathname
  expect(confirmation).toMatch(/^\/orders\/confirmation\//)
  const codes = async () => {
    await waitFor(() =>
      expect(screen.getAllByRole('img', { name: /Order QR code/ })).toHaveLength(2),
    )
    return screen
      .getAllByRole('img', { name: /Order QR code/ })
      .map((img) => img.getAttribute('src'))
  }
  const images = await codes()
  expect(new Set(images).size).toBe(2)
  expect(screen.getAllByRole('link', { name: 'Save QR code' })).toHaveLength(2)
  cleanup()
  queryClient.clear()
  open(confirmation)
  expect(await codes()).toEqual(images)
  fireEvent.click(screen.getByRole('link', { name: 'My orders' }))
  await screen.findByRole('heading', { name: 'My orders' })
  await waitFor(() =>
    expect(screen.getAllByRole('button', { name: /Track order & QR/ })).toHaveLength(2),
  )
  for (const button of screen.getAllByRole('button', { name: /Track order & QR/ }))
    fireEvent.click(button)
  expect(await codes()).toEqual(images)
  expect(readCart('demo')).toHaveLength(0)
  const now = Date.now()
  vi.spyOn(Date, 'now').mockReturnValue(now + 25 * 60 * 60 * 1000)
  await click('Refresh orders')
  await waitFor(() => {
    const timelines = screen.getAllByRole('list', { name: 'Order tracking' })
    expect(timelines).toHaveLength(2)
    for (const timeline of timelines) {
      expect(
        within(timeline)
          .getAllByRole('listitem')
          .map((row) => row.querySelector('span')?.textContent),
      ).toEqual(['Expired', 'Awaiting shop confirmation'])
    }
  })
  expect(screen.queryByText(/Shop confirmation deadline/)).toBeNull()
}, 15000)
test('profile checks phone and current password, then signs out when the email changes', async () => {
  open('/profile')
  await screen.findByLabelText('Phone number', {}, { timeout: 3000 })
  fill('Phone number', '123')
  await click('Save changes')
  await screen.findByText(/Enter a phone number/)
  fill('Phone number', '0987654321')
  fill('Your name', 'Alex Smith')
  fill('Email address', 'alex2@example.com')
  fill('Current password', 'wrong123')
  await click('Save changes')
  await screen.findByText(/Check your current password/)
  fill('Current password', 'shoppea')
  await click('Save changes')
  await screen.findByText('Welcome back')
  await waitFor(() => expect(window.location.pathname).toBe('/login'))
  expect(loginDemo({ email: 'alex2@example.com', password: 'shoppea' }).data.user.name).toBe(
    'Alex Smith',
  )
})
