import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useSession } from '@/views/login/queries/useLogin'

export function useMerchantAction() {
  const { data: user } = useSession()
  const { t } = useTranslation()
  return (event: React.MouseEvent) => {
    if (!user) return
    event.preventDefault()
    toast.info(t(user.role === 'MERCHANT' ? 'alreadyMerchant' : 'merchantSignOut'))
  }
}
