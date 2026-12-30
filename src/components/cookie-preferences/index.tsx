import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Cookie, X } from 'lucide-react'
import { saveChoice, type Choice } from '@/utils/preferences'
import s from './CookiePreferences.module.scss'

export function CookiePreferences({ onDismiss }: { onDismiss: () => void }) {
  const { t, i18n } = useTranslation()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal?.()
    dialog.querySelector('h2')?.focus({ preventScroll: true })
    return () => dialog.close?.()
  }, [])
  function choose(value: Choice) {
    saveChoice(value, i18n.language)
    onDismiss()
  }
  return (
    <dialog
      ref={ref}
      className={s.dialog}
      aria-labelledby="cookies-title"
      aria-describedby="cookies-info"
      onCancel={onDismiss}
    >
      <div className={s.title}>
        <Cookie size={21} />
        <h2 tabIndex={-1} id="cookies-title">
          {t('cookieSettings')}
        </h2>
        <button aria-label={t('close')} onClick={onDismiss}>
          <X size={19} />
        </button>
      </div>
      <p id="cookies-info">
        {t('cookieInfo')}{' '}
        <a
          style={{ display: 'inline', textDecoration: 'underline' }}
          target="_blank"
          rel="noopener noreferrer"
          href={'/policies/cookies?lang=' + i18n.language}
        >
          {t('legal.cookies')}
        </a>
      </p>
      <div className={s.actions}>
        <button className="secondary" onClick={() => choose('essential')}>
          {t('essential')}
        </button>
        <button className="primary" onClick={() => choose('all')}>
          {t('acceptAll')}
        </button>
      </div>
    </dialog>
  )
}
