import { afterEach, expect, test, vi } from 'vitest'
import { act, cleanup, render, screen, fireEvent, within } from '@testing-library/react'
import '@/i18n'
import { App } from '@/App'
import { AppProviders } from '@/providers/AppProviders'
import { queryClient } from '@/configs/query-client'
import { HeroSlider } from '@/views/home/components/hero-slider'

afterEach(() => {
  cleanup()
  queryClient.clear()
  vi.useRealTimers()
})
function openHome() {
  window.history.replaceState({}, '', '/')
  render(
    <AppProviders>
      <App />
    </AppProviders>,
  )
  return within(screen.getByRole('region', { name: 'Explore Shoppea' }))
}
test('the landing banner loops every five seconds and pauses on request', () => {
  vi.useFakeTimers()
  render(
    <AppProviders>
      <HeroSlider />
    </AppProviders>,
  )
  const href = () => screen.getByRole('link').getAttribute('href')
  const tick = (ms: number) =>
    act(() => {
      vi.advanceTimersByTime(ms)
    })
  tick(4999)
  expect(href()).toBe('/products')
  tick(1)
  expect(href()).toBe('/shops')
  tick(5000)
  expect(href()).toBe('/register?role=merchant')
  tick(5000)
  expect(href()).toBe('/products')
  fireEvent.click(screen.getByRole('button', { name: 'Pause slides' }))
  tick(15000)
  expect(href()).toBe('/products')
  fireEvent.click(screen.getByRole('button', { name: 'Play slides' }))
  tick(5000)
  expect(href()).toBe('/shops')
})
test('the first slide opens the product directory with combined filters and detail links', async () => {
  const hero = openHome()
  fireEvent.click(hero.getByRole('link', { name: 'Browse products' }))
  await screen.findByRole('heading', { name: 'Discover Products' }, { timeout: 3000 })
  expect(window.location.pathname).toBe('/products')
  fireEvent.click(await screen.findByRole('button', { name: 'Audio' }))
  await screen.findByText('Showing all 8 results.')
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Earbuds' } })
  await screen.findByText('Showing all 2 results.')
  expect(screen.getAllByRole('article')).toHaveLength(2)
  fireEvent.click(screen.getByRole('link', { name: 'Wireless Earbuds' }))
  await screen.findByRole('heading', { name: 'Wireless Earbuds', level: 1 }, { timeout: 3000 })
})
test('the second slide opens shops, scopes search and links to a storefront', async () => {
  const hero = openHome()
  fireEvent.click(hero.getByRole('button', { name: 'Slide 2' }))
  fireEvent.click(hero.getByRole('link'))
  await screen.findByRole('heading', { name: 'Featured Makers Spotlight' }, { timeout: 3000 })
  expect(window.location.pathname).toBe('/shops')
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'River Coffee' } })
  await screen.findByText('Showing 1 of 1')
  fireEvent.click(await screen.findByRole('button', { name: /River Coffee House/ }))
  await screen.findByRole('heading', { name: 'River Coffee House', level: 1 }, { timeout: 3000 })
})
test('the third slide opens registration with Merchant selected', async () => {
  const hero = openHome()
  fireEvent.click(hero.getByRole('button', { name: 'Slide 3' }))
  fireEvent.click(hero.getByRole('link', { name: 'Become a merchant' }))
  await screen.findByRole('radio', { name: 'Merchant', checked: true }, { timeout: 3000 })
})
