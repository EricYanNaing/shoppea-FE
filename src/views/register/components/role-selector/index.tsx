import { ShoppingBag, Store } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { UseFormRegister } from 'react-hook-form'
import type { Registration } from '../../types'
import { roles } from '../../constants/register'
export function RoleSelector({ register }: { register: UseFormRegister<Registration> }) {
  const { t } = useTranslation()
  return (
    <fieldset aria-label={t('role')}>
      {roles.map((role) => (
        <label key={role}>
          <input type="radio" {...register('role')} value={role} />
          {role === 'CUSTOMER' ? <ShoppingBag size={19} /> : <Store size={19} />}
          {t(role === 'CUSTOMER' ? 'shopper' : 'merchant')}
        </label>
      ))}
    </fieldset>
  )
}
