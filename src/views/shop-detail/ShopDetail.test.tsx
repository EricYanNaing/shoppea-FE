import { afterEach, expect, test } from 'vitest'
import { cleanup, render, screen, fireEvent, within } from '@testing-library/react'
import '@/i18n'
import { App } from '@/App'
import { AppProviders } from '@/providers/AppProviders'
import { queryClient } from '@/configs/query-client'
import { getShop } from '@/views/home/api/homeApi'
import sample from './fake-responses/wave-audio-studio.json'
import { shopPath } from './constants/shop-detail'
const url = shopPath(sample.data.slug)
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
test('shop detail matches the public shop fixture', async () => {
  expect(await getShop(sample.data.slug)).toEqual(sample)
})
test('category tiles and local search combine within one shop', async () => {
  open()
  await screen.findByRole('heading', { name: 'Products 4' }, { timeout: 3000 })
  const tiles = within(screen.getByRole('group', { name: 'Shop by category' }))
  fireEvent.click(tiles.getByRole('button', { name: /Headphones/ }))
  await screen.findByRole('heading', { name: 'Products 2' })
  const input = screen.getByRole('searchbox', { name: 'Search in Wave Audio Studio' })
  fireEvent.change(input, { target: { value: 'Studio' } })
  await screen.findByRole('heading', { name: 'Products 1' })
  expect(screen.getByRole('link', { name: 'Studio Headphones' }).getAttribute('href')).toBe(
    '/products/wave-audio-studio/studio-headphones',
  )
  expect(window.location.search).toContain('category=headphones')
  fireEvent.change(input, { target: { value: 'Earbuds' } })
  await screen.findByText('No matching products')
  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
  await screen.findByRole('heading', { name: 'Products 4' })
  expect(window.location.search).toBe('')
})
test('guest cart opens login with a link back to the filtered shop', async () => {
  open(url + '?category=earbuds')
  fireEvent.click(await screen.findByRole('button', { name: /Add to cart.*Wireless Earbuds/ }))
  await screen.findByText('Welcome back')
  fireEvent.click(screen.getByRole('link', { name: 'View Store' }))
  await screen.findByRole('heading', { name: 'Products 1' })
  expect(window.location.search).toBe('?category=earbuds')
})
test('missing shops never display the marketplace feed', async () => {
  open('/shops/missing')
  await screen.findByText('This store is unavailable.', {}, { timeout: 3500 })
  expect(screen.queryAllByRole('article')).toHaveLength(0)
})
