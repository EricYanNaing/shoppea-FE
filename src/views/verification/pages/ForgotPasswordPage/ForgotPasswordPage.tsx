import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Field } from '@/components/input'
import { loginSchema } from '@/views/login/utils/login-validation'
import { CodeField } from '../../components/code-field'
import { useVerification } from '../../queries/useVerification'
import { resetPassword } from '../../api/verificationApi'
import { verificationError } from '../../utils/verification-helper'
import type { ResetInput } from '../../types'

export default function ForgotPasswordPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { state } = useLocation()
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<Omit<ResetInput, 'code'>>({
    shouldUnregister: true,
    defaultValues: { email: state?.email ?? '' },
  })
  const verification = useVerification('reset', watch('email'))
  const mutation = useMutation({ mutationFn: resetPassword })
  return (
    <>
      <h1>{t('resetTitle')}</h1>
      <form
        noValidate
        onSubmit={handleSubmit((values) => {
          if (!verification.sent) return verification.send()
          if (!verification.validate()) return
          mutation.mutate(
            { ...values, email: verification.email, code: verification.code },
            {
              onSuccess: () => {
                toast.success(t('resetDone'))
                navigate('/login', {
                  replace: true,
                  state: { ...state, email: verification.email },
                })
              },
            },
          )
        })}
      >
        <Field field={register('email')} autoComplete="email" />
        <CodeField state={verification} busy={mutation.isPending} />
        {verification.sent && (
          <>
            <Field
              field={register('password', {
                validate: (v) => {
                  const parsed = loginSchema.shape.password.safeParse(v)
                  return parsed.success || parsed.error.issues[0].message
                },
              })}
              autoComplete="new-password"
              error={errors.password?.message}
            />
            <Field
              field={register('confirmPassword', {
                validate: (v, values) => v === values.password || 'mismatch',
              })}
              autoComplete="new-password"
              error={errors.confirmPassword?.message}
            />
            {mutation.isError && <span role="alert">{t(verificationError(mutation.error))}</span>}
            <button className="primary" disabled={verification.pending || mutation.isPending}>
              {t('resetAction')}
            </button>
          </>
        )}
      </form>
      <p>
        <Link to="/login" state={state}>
          {t('login')}
        </Link>
      </p>
    </>
  )
}
