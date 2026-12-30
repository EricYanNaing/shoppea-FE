import { useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpRight, Copy, MessageCircle, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { StoreContact } from '@/types/store-contact'
import { contactLinks } from './contact'
import s from './MerchantContact.module.scss'

type Props = {
  name: string
  contacts?: StoreContact[]
  message?: string
  pending?: boolean
}

export function MerchantContact({ name, contacts, message, pending }: Props) {
  const { t, i18n } = useTranslation()
  const [feedback, setFeedback] = useState('')
  const id = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const preview = useRef<HTMLParagraphElement>(null)
  const links = contactLinks(contacts)
  if (!links.length) return null

  async function copyMessage() {
    if (!message) return
    try {
      await navigator.clipboard.writeText(message)
      // Toast notifications outside a modal are behind the browser's top layer.
      setFeedback('messageCopied')
    } catch {
      if (preview.current) window.getSelection()?.selectAllChildren(preview.current)
      setFeedback('manualCopy')
    }
  }

  return (
    <>
      <button
        type="button"
        className={s.trigger}
        aria-haspopup="dialog"
        aria-controls={id}
        onClick={() => dialog.current?.showModal()}
      >
        <MessageCircle size={17} />
        {t('contactMerchant')}
      </button>
      {createPortal(
        <dialog
          ref={dialog}
          id={id}
          className={s.dialog}
          aria-labelledby={id + '-title'}
          onClick={(e) => {
            if (e.target === e.currentTarget) e.currentTarget.close()
          }}
          onClose={() => setFeedback('')}
        >
          <div className={s.panel}>
            <div className={s.heading}>
              <div>
                <small>{t('contactMerchant')}</small>
                <h2 id={id + '-title'}>{name}</h2>
              </div>
              <button type="button" aria-label={t('close')} onClick={() => dialog.current?.close()}>
                <X size={20} />
              </button>
            </div>
            {message && (
              <div className={s.preview}>
                <p ref={preview}>{message}</p>
                <button type="button" className="primary" onClick={copyMessage}>
                  <Copy size={16} />
                  {t('copyOrderMessage')}
                </button>
                <output aria-live="polite">{feedback && t(feedback)}</output>
              </div>
            )}
            <p className={s.hint}>{t(message ? 'pasteToShop' : 'chooseContact')}</p>
            {links.map((link, index) => (
              <a
                key={link.id}
                className={s.channel}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>
                  <strong>
                    {link.label || t(link.isPrimary ? 'mainPage' : 'alternatePage')}
                    {!link.label && !link.isPrimary && links.length > 2 && ' ' + index}
                  </strong>
                  <small>{link.name}</small>
                </span>
                {link.isPrimary && <b>{t('primaryContact')}</b>}
                <ArrowUpRight size={18} />
              </a>
            ))}
            {pending && (
              <p className={s.notice}>
                {t('waitForShop')} {t('legal.noPin')}{' '}
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href={'/policies/safety?lang=' + i18n.language}
                >
                  {t('legal.safety')}
                </a>
              </p>
            )}
          </div>
        </dialog>,
        document.body,
      )}
    </>
  )
}
