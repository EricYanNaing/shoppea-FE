import { afterEach, expect, test, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import i18n from '@/i18n'
import { contactLinks } from '@/components/merchant-contact/contact'
import type { OrderDetail } from '../../types'
import { OrderCard } from './index'

vi.mock('../../queries/useOrders', () => ({
  useOrder: () => ({}),
  useQr: (id: string) => ({ data: 'data:image/png;base64,' + btoa(id) }),
}))

function receipt(id: string): OrderDetail {
  const date = '2026-12-01T00:00:00Z'
  return {
    id,
    storeId: id,
    storeName: 'Shop ' + id,
    store: {
      contacts: [
        {
          id: '2',
          platform: 'FACEBOOK',
          url: 'https://facebook.com/profile.php?id=42',
          isPrimary: false,
        },
        { id: '1', platform: 'MESSENGER', url: 'https://m.me/' + id, isPrimary: true },
      ],
    },
    address: {
      name: 'Customer',
      phone: '123456789',
      street: 'Private Street',
      city: 'City',
      country: 'Thailand',
      region: null,
      postalCode: null,
      notes: 'Secret',
    },
    items: [],
    history: [],
    createdAt: date,
    updatedAt: date,
    expiresAt: date,
    status: 'PENDING',
    paymentStatus: 'UNPAID',
    shippingMethod: 'STANDARD',
    currency: 'THB',
    subtotalMinor: 5000,
    shippingMinor: 0,
    totalMinor: 5000,
  }
}
afterEach(async () => {
  cleanup()
  vi.unstubAllGlobals()
  await i18n.changeLanguage('en')
})

test('split orders copy and share only the selected shop’s data', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  const share = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { clipboard: { writeText }, canShare: () => true, share })
  const rows = [receipt('first'), receipt('second')]
  render(
    <>
      {rows.map((row) => (
        <OrderCard key={row.id} receipt={row} summary={row} />
      ))}
    </>,
  )
  const second = within(screen.getAllByRole('article')[1])
  const dialog = document.querySelectorAll('dialog')[1]
  dialog.showModal = () => {
    dialog.open = true
  }
  fireEvent.click(second.getByRole('button', { name: 'Contact shop' }))
  const picker = within(screen.getByRole('dialog', { name: 'Shop second' }))
  expect(picker.getAllByRole('link')[0].getAttribute('href')).toBe('https://m.me/second')
  expect(picker.getByText('Alternate page')).toBeTruthy()
  expect(picker.queryByText('42')).toBeNull()
  fireEvent.click(picker.getByRole('button', { name: 'Copy order message' }))
  await picker.findByText('Message copied')
  const text = writeText.mock.calls[0][0]
  expect(text).toContain('Shop second')
  expect(text).toContain('#second')
  expect(text).toContain('50.00')
  expect(text).not.toMatch(/first|Private Street|Customer|123456789|Secret/)
  dialog.open = false
  fireEvent.click(second.getByRole('button', { name: 'Share QR code' }))
  const files = share.mock.calls[0][0].files
  expect(files).toHaveLength(1)
  expect(files[0]).toMatchObject({ name: 'second.png', type: 'image/png', size: 6 })
})

test.each(['my', 'th', 'en'])(
  'paid messages in %s avoid payment instructions and keep a QR download',
  async (language) => {
    await i18n.changeLanguage(language)
    const row = receipt('example')
    row.paymentStatus = 'PAID'
    render(<OrderCard receipt={row} summary={row} />)
    expect(screen.getByText(new RegExp(i18n.t('askOrder'), 'u'))).toBeTruthy()
    expect(screen.queryByText(i18n.t('waitForShop'))).toBeNull()
    expect(screen.getByRole('link', { name: i18n.t('saveQr') })).toBeTruthy()
    expect(screen.queryByRole('button', { name: i18n.t('shareQr') })).toBeNull()
  },
)
test('invalid or missing social links are omitted', () => {
  expect(contactLinks()).toEqual([])
  const contact = receipt('example').store!.contacts[0]
  expect(contactLinks([{ ...contact, displayName: 'Online sales' }])[0].label).toBe('Online sales')
  for (const url of [
    'javascript:alert(1)',
    'https://facebook.com.example.org/shop',
    'https://m.me/shop',
    'http://facebook.com/shop',
  ]) {
    expect(contactLinks([{ ...contact, url }])).toEqual([])
  }
})
