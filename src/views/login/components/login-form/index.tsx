import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Field } from '@/components/input'
import { loginErrorKey } from '../../api/loginApi'
import { useLogin } from '../../queries/useLogin'
import { loginSchema } from '../../utils/login-validation'
import type { Credentials } from '../../types'
import { mock } from '@/configs/environment'
import { Link, useLocation } from 'react-router-dom'
export function LoginForm() {
  const { t } = useTranslation()
  const mutation = useLogin()
  const { state } = useLocation()
  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<Credentials>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: state?.email ?? '' },
  })

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => {
        mutation.mutate(values, { onSuccess: () => toast.success(t('signedIn')) })
      })}
    >
      <Field field={register('email')} error={errors.email?.message} autoComplete="email" />
      <Field
        field={register('password')}
        error={errors.password?.message}
        autoComplete="current-password"
      />
      {!mock && (
        <Link
          style={{ justifySelf: 'end', fontSize: 14 }}
          to="/forgot-password"
          state={{ ...state, email: watch('email') }}
        >
          {t('forgotPassword')}
        </Link>
      )}
      {mutation.isError && <span role="alert">{t(loginErrorKey(mutation.error))}</span>}
      <button className="primary" disabled={mutation.isPending}>
        {t('login')}
      </button>{' '}
    </form>
  )
}
