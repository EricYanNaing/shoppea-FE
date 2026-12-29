import { Check, CircleAlert, Info, TriangleAlert, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Toaster } from 'sonner'
import s from './Notifications.module.scss'

export function Notifications() {
  const { t } = useTranslation()
  return (
    <Toaster
      position="top-center"
      offset={16}
      mobileOffset={{ top: 'calc(12px + env(safe-area-inset-top))', left: 12, right: 12 }}
      closeButton
      className={s.stack}
      icons={{
        success: <Check size={16} />,
        error: <CircleAlert size={21} />,
        warning: <TriangleAlert size={21} />,
        info: <Info size={21} />,
        close: <X size={18} />,
      }}
      toastOptions={{
        unstyled: true,
        closeButtonAriaLabel: t('close'),
        classNames: {
          toast: s.toast,
          icon: s.icon,
          content: s.content,
          closeButton: s.close,
          actionButton: s.action,
        },
      }}
    />
  )
}
