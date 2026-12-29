import { afterEach, expect, test, vi } from 'vitest'
import { waitFor, act, cleanup, render, screen, fireEvent, within } from '@testing-library/react'
import '@/i18n'
import { App } from '@/App'
import { AppProviders } from '@/providers/AppProviders'
import { queryClient } from '@/configs/query-client'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  queryClient.clear()
})
async function openHome() {
  window.history.replaceState({}, '', '/')
  render(
    <AppProviders>
      <App />
    </AppProviders>,
  )
  await screen.findByText('Studio Headphones')
}
test('name search filters both lists, shop selection opens its products and can be cleared', async () => {
  await openHome()
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'coffee' } })
  fireEvent.submit(screen.getByRole('search'))
  await screen.findByRole('heading', { name: 'Explore shops 2' })
  await screen.findByRole('heading', { name: 'Products 8' })
  fireEvent.click(screen.getByRole('button', { name: /River Coffee House/ }))
  await screen.findByRole('heading', { name: 'Products 4' })
  expect(screen.getAllByRole('article')).toHaveLength(4)
  expect(screen.queryByText('Studio Headphones')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Remove filter · River Coffee House' }))
  await screen.findByText('Studio Headphones')
})
function mockBoundaries() {
  const callbacks = new Map<string, () => void>()
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(
        private callback: (entries: { isIntersecting: boolean }[]) => void,
        private options: IntersectionObserverInit,
      ) {}
      observe(node: HTMLElement) {
        if (node.tagName === 'DIV')
          callbacks.set(this.options.root ? 'shops' : 'products', () =>
            this.callback([{ isIntersecting: true }]),
          )
      }
      disconnect() {}
    },
  )
  return (key: string) =>
    act(() => {
      callbacks.get(key)!()
    })
}
test('shop slider appends the next page independently of product scrolling', async () => {
  const reach = mockBoundaries()
  await openHome()
  const row = within(await screen.findByRole('group', { name: 'Shops' }))
  expect(row.getAllByRole('button')).toHaveLength(12)
  reach('shops')
  await row.findByRole('button', { name: /Trail Supply/ })
  expect(row.getAllByRole('button')).toHaveLength(24)
  expect(screen.getAllByRole('article')).toHaveLength(12)
})
test('shop and product categories filter independently and pagination appends', async () => {
  const reach = mockBoundaries()
  await openHome()
  expect(screen.queryByText('Load more')).toBeNull()
  expect(screen.getAllByRole('article')).toHaveLength(12)
  reach('products')
  await screen.findByText('Metro Studio Headphones')
  expect(screen.getAllByRole('article')).toHaveLength(24)
  fireEvent.click(
    within(screen.getByRole('group', { name: 'Shop categories' })).getByRole('button', {
      name: 'Beauty',
    }),
  )
  await screen.findByRole('heading', { name: 'Explore shops 2' })
  expect(screen.getAllByRole('article')).toHaveLength(24)
  fireEvent.click(screen.getByRole('button', { name: 'Audio' }))
  await screen.findByRole('heading', { name: 'Products 8' })
  expect(screen.getByRole('button', { name: /Dew House/ })).toBeTruthy()
  expect(screen.getAllByRole('article')).toHaveLength(8)
})
test('guest bottom navigation routes cart to login', async () => {
  await openHome()
  fireEvent.click(screen.getByRole('button', { name: 'Cart' }))
  await screen.findByText('Welcome back')
})

test('the footer links back to the top and completion only appears after the last page', async () => {
  const reach = mockBoundaries()
  await openHome()
  const footer = within(screen.getByRole('contentinfo'))
  expect(footer.getByRole('link', { name: 'Back to top' }).getAttribute('href')).toBe('#home')
  for (let page = 1; page < 8; page++) {
    expect(screen.queryByText(/You’ve seen all/)).toBeNull()
    reach('products')
    await waitFor(() => expect(document.querySelectorAll('article')).toHaveLength((page + 1) * 12))
  }
  expect(screen.getByText('You’ve seen all 96 products.')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Audio' }))
  await screen.findByText('Showing all 8 results.')
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'nonexistent' } })
  fireEvent.submit(screen.getByRole('search'))
  await screen.findByText('No matching products')
  expect(screen.queryByText(/Showing all|You’ve seen all/)).toBeNull()
}, 10000)
