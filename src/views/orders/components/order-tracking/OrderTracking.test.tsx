import { test, expect } from 'vitest'
import { render, within } from '@testing-library/react'
import '@/i18n'
import { OrderTracking } from './index'
import type { OrderEvent } from '../../types'

test('shows fulfillment updates newest first and skips payment-only changes', () => {
  const history: OrderEvent[] = [
    { status: 'PENDING', paymentStatus: 'UNPAID', createdAt: '2026-12-01T10:00:00Z' },
    { status: 'CONFIRMED', paymentStatus: 'UNPAID', createdAt: '2026-12-01T11:00:00Z' },
    { status: 'CONFIRMED', paymentStatus: 'PAID', createdAt: '2026-12-01T11:30:00Z' },
    { status: 'PREPARING', paymentStatus: 'PAID', createdAt: '2026-12-01T12:00:00Z' },
    { status: 'SHIPPED', paymentStatus: 'PAID', createdAt: '2026-12-01T13:00:00Z' },
  ]
  const last = history[history.length - 1]
  const view = render(<OrderTracking order={{ ...last, updatedAt: last.createdAt, history }} />)
  const rows = within(view.getByRole('list')).getAllByRole('listitem')
  expect(rows.map((r) => r.querySelector('time')?.dateTime)).toEqual(
    [history[4], history[3], history[1], history[0]].map((e) => e.createdAt),
  )
  expect(rows[0].getAttribute('aria-current')).toBe('step')
  expect(rows[0].textContent).toContain('Shipped')
  view.unmount()
})
