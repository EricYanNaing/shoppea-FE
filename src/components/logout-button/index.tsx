import { useRef } from 'react'
import { LogOut } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ConfirmDialog } from '@/components/confirm-dialog'

export function LogoutButton({ pending, onConfirm }: { pending: boolean; onConfirm: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { t } = useTranslation()
  return (
    <>
      <button
        className="signout"
        aria-haspopup="dialog"
        aria-label={t('logout')}
        title={t('logout')}
        disabled={pending}
        onClick={() => dialog.current?.showModal()}
      >
        <LogOut size={18} />
      </button>
      <ConfirmDialog
        ref={dialog}
        icon={LogOut}
        title={t('logoutTitle')}
        description={t('logoutDescription')}
        confirmLabel={t('logout')}
        pending={pending}
        onConfirm={onConfirm}
      />
    </>
  )
}
