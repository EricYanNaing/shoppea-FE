import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Field } from '@/components/input'
import { useRegister } from '../../queries/useRegister'
import { registerSchema } from '../../utils/register-validation'
import type { Registration } from '../../types'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { mock } from '@/configs/environment'
import { RoleSelector } from '../role-selector'
export function RegisterForm() {
  const { t } = useTranslation()
  const mutation = useRegister()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<Registration>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: params.get('role') === 'merchant' ? 'MERCHANT' : 'CUSTOMER' },
  })
  const blocked = !mock && watch('role') === 'MERCHANT'
  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => {
        if (!blocked)
          mutation.mutate(values, {
            onSuccess: (user) => {
              toast.success(t('created'))
              navigate('/login', { replace: true, state: { email: user.email } })
            },
          })
      })}
    >
      <RoleSelector register={register} />
      {blocked ? (
        <p role="status">{t('unavailable')}</p>
      ) : (
        <>
          <Field field={register('name')} error={errors.name?.message} autoComplete="name" />
          <Field field={register('email')} error={errors.email?.message} autoComplete="email" />
          <Field
            field={register('password')}
            error={errors.password?.message}
            autoComplete="new-password"
          />
          <Field
            field={register('confirmPassword')}
            error={errors.confirmPassword?.message}
            autoComplete="new-password"
          />
          {mutation.isError && <span role="alert">{t('badRegister')}</span>}
          <button className="primary" disabled={mutation.isPending}>
            {t('register')}
          </button>
        </>
      )}{' '}
    </form>
  )
}
