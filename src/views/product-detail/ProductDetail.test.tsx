import { afterEach, expect, test } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import '@/i18n'
import { App } from '@/App'
import { AppProviders } from '@/providers/AppProviders'
import { queryClient } from '@/configs/query-client'
import example from './fake-responses/studio-headphones.json'
import { getProductDetail } from './api/productDetailApi'
import { priceOf, initialVariant } from './utils/product-helper'
const url = '/products/wave-audio-studio/studio-headphones'
function open(path = url) {
  window.history.replaceState({}, '', path)
  render(
    <AppProviders>
      <App />
    </AppProviders>,
  )
}
afterEach(() => {
  cleanup()
  queryClient.clear()
  sessionStorage.clear()
})
test('card opens a public product, gallery and shop inventory', async () => {
  open('/')
  fireEvent.click(await screen.findByRole('link', { name: 'Studio Headphones' }))
  await screen.findByRole('heading', { name: 'Studio Headphones', level: 1 })
  expect(window.location.pathname).toBe(url)
  expect(screen.getByText('SP-1-1')).toBeTruthy()
  const thumb = screen.getByRole('button', { name: 'Image 2 of 4' })
  fireEvent.click(thumb)
  expect(thumb.getAttribute('aria-pressed')).toBe('true')
  await screen.findByRole('link', { name: 'Wireless Earbuds' })
  fireEvent.click(screen.getAllByRole('link', { name: 'View Store' })[0])
  await screen.findByRole('heading', { name: 'Products 4' })
})
test('stock limits, quantity and price follow the selected variant across sign in', async () => {
  open()
  fireEvent.click(await screen.findByRole('button', { name: 'Silver' }))
  expect(screen.getByText('SP-1-2')).toBeTruthy()
  const plus = screen.getByRole('button', { name: 'Increase quantity' }) as HTMLButtonElement
  for (let i = 0; i < 5; i++) fireEvent.click(plus)
  expect(plus.disabled).toBe(true)
  expect(screen.getByLabelText('Quantity').textContent).toBe('4')
  fireEvent.click(screen.getByRole('button', { name: /Add to cart.*7,760/ }))
  await screen.findByText('Welcome back')
  fireEvent.change(screen.getByLabelText('Email address'), {
    target: { value: 'alex@example.com' },
  })
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'shoppea' } })
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
  await screen.findByText('SP-1-2')
  expect(screen.getByLabelText('Quantity').textContent).toBe('4')
})
test('missing product shows a public recovery link', async () => {
  open('/products/wave-audio-studio/missing')
  await screen.findByText('This product is unavailable.')
  expect(screen.getByRole('link', { name: 'Back to home' })).toBeTruthy()
})
test('sample response stays consistent with the catalog and sale pricing', async () => {
  const response = await getProductDetail('wave-audio-studio', 'studio-headphones')
  expect(response).toEqual(example)
  const [black, silver] = response.data.variants
  const discounted = { ...silver, isOnSale: true, salePriceMinor: 99000 }
  expect(priceOf(discounted)).toBe(99000)
  expect(initialVariant({ ...response.data, variants: [black, discounted] })).toEqual(discounted)
})
test('out of stock product cannot be added', async () => {
  open('/products/peak-coffee-supply/metro-morning-blend-coffee')
  await screen.findByRole('heading', { name: 'Metro Morning Blend Coffee' })
  expect((screen.getByRole('button', { name: 'Add to cart' }) as HTMLButtonElement).disabled).toBe(
    true,
  )
})
