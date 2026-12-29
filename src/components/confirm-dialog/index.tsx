import { useId, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import type { LucideIcon } from 'lucide-react'
import s from './ConfirmDialog.module.scss'

type Props = {
  ref: Ref<HTMLDialogElement>
  icon: LucideIcon
  title: string
  description: string
  confirmLabel: string
  onConfirm: () => void
  onClose?: () => void
  pending?: boolean
  danger?: boolean
}

export function ConfirmDialog({
  ref,
  icon: Icon,
  title,
  description,
  confirmLabel,
  onConfirm,
  onClose,
  pending,
  danger,
}: Props) {
  const id = useId()
  const { t } = useTranslation()
  return (
    <dialog
      ref={ref}
      className={s.dialog}
      aria-labelledby={id}
      aria-describedby={id + '-description'}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
    >
      <div className={danger ? s.danger : undefined}>
        <div className={s.panel}>
          <Icon className={s.icon} aria-hidden="true" />
          <h2 id={id}>{title}</h2>
          <p id={id + '-description'}>{description}</p>
          <div className={s.actions}>
            <button
              type="button"
              className="secondary"
              onClick={(event) => event.currentTarget.closest('dialog')?.close()}
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              className="primary"
              disabled={pending}
              onClick={(event) => {
                event.currentTarget.closest('dialog')?.close()
                onConfirm()
              }}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  )
}
