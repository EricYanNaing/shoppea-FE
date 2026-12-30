import { useTranslation } from 'react-i18next'
import { useId } from 'react'
import { Mail, Inbox } from 'lucide-react'
import type { useVerification } from '../../queries/useVerification'
import s from './CodeField.module.scss'
export function CodeField({
  state,
  busy = false,
}: {
  state: ReturnType<typeof useVerification>
  busy?: boolean
}) {
  const { t } = useTranslation()
  const id = useId()
  const { sent, pending, code, send, seconds, error, purpose, email, change } = state
  return (
    <div className={s.panel}>
      {sent && <label htmlFor={id}>{t('verificationCode')}</label>}
      <div className={s.row}>
        {sent && (
          <input
            id={id}
            autoFocus
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="000000"
            aria-describedby={id + '-hint'}
            value={code}
            onChange={(event) => change(event.target.value)}
          />
        )}
        <button type="button" disabled={pending || busy || seconds > 0} onClick={send}>
          {!sent && <Mail size={17} />}
          {pending
            ? t('sendingCode')
            : seconds
              ? t('resendIn', { seconds })
              : t(sent ? 'resendCode' : 'sendCode')}
        </button>
      </div>
      {sent && (
        <span id={id + '-hint'} role="status">
          {t(purpose === 'reset' ? 'resetHint' : 'codeHint', { email })}
          <span className={s.reminder}>
            <Inbox size={16} aria-hidden="true" />
            {t('spamHint')}
          </span>
        </span>
      )}
      {error && <span role="alert">{t(error)}</span>}
    </div>
  )
}
