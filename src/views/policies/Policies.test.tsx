import { test, expect, afterEach } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import i18n from '@/i18n'
import { policyIds } from './constants/policies'
import PolicyPage from './pages/PolicyPage'
import { PolicyConsent } from './components/policy-consent'
import { saveChoice, cookieChoice } from '@/utils/preferences'

afterEach(async () => {
  cleanup()
  await i18n.changeLanguage('en')
  document.cookie = 'shoppea_consent=; Path=/; Max-Age=0'
  localStorage.clear()
})
test.each(['en', 'my', 'th'])('all documents, notices and links render in %s', async (language) => {
  await i18n.changeLanguage(language)
  for (const id of policyIds) {
    const view = render(
      <MemoryRouter initialEntries={['/policies/' + id]}>
        <Routes>
          <Route path="/policies/:document" element={<PolicyPage />} />
        </Routes>
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(i18n.t('legal.' + id))
    expect(view.container.querySelectorAll('details').length).toBeGreaterThanOrEqual(2)
    expect(screen.getByRole('link', { name: /shoppeahub97/ }).getAttribute('href')).toBe(
      'mailto:shoppeahub97@gmail.com',
    )
    view.unmount()
  }
  render(
    <MemoryRouter>
      <PolicyConsent checked={false} change={() => {}} />
    </MemoryRouter>,
  )
  expect(screen.getAllByRole('link').map((el) => el.getAttribute('href'))).toEqual([
    '/policies/terms?lang=' + language,
    '/policies/privacy?lang=' + language,
  ])
  expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(false)
})
test('optional language storage can be withdrawn independently', () => {
  saveChoice('all', 'th')
  expect(localStorage.getItem('language')).toBe('th')
  saveChoice('essential', 'th')
  expect(cookieChoice()).toBe('essential')
  expect(localStorage.getItem('language')).toBeNull()
  expect(document.cookie).toContain('essential:1.0:th:')
})
