import { Trans, useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { policyPath } from '../../utils/policy-helper'
import type { PolicyId } from '../../types'
import s from './PolicyConsent.module.scss'

export function PolicyConsent({
  checkout = false,
  checked,
  change,
  invalid = false,
}: {
  checkout?: boolean
  checked: boolean
  change: (value: boolean) => void
  invalid?: boolean
}) {
  const { t, i18n } = useTranslation()
  const link = (key: PolicyId) => (
    <Link
      to={policyPath(key) + '?lang=' + i18n.language}
      target="_blank"
      rel="noopener noreferrer"
    />
  )
  return (
    <div className={s.consent}>
      <label>
        <input
          type="checkbox"
          required
          checked={checked}
          aria-invalid={invalid}
          onChange={(event) => change(event.target.checked)}
        />
        <span>
          <Trans
            i18nKey={checkout ? 'legal.checkout' : 'legal.signup'}
            components={{
              terms: link('terms'),
              privacy: link('privacy'),
              returns: link('returns'),
            }}
          />
        </span>
      </label>
      {invalid && <div role="alert">{t('legal.required')}</div>}
    </div>
  )
}
