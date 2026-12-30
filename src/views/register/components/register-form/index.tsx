import { CodeField } from '@/views/verification/components/code-field'
import { useVerification } from '@/views/verification/queries/useVerification'
import { verificationError } from '@/views/verification/utils/verification-helper'
import { mock } from '@/configs/environment'
import { useState } from 'react'
import { PolicyConsent } from '@/views/policies/components/policy-consent'
import { policyInput } from '@/views/policies/utils/policy-helper'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Field } from '@/components/input'
import { useRegister } from '../../queries/useRegister'
import { registerSchema } from '../../utils/register-validation'
import type { Registration } from '../../types'
import { useNavigate } from 'react-router-dom'

export function RegisterForm() {
  const { t, i18n } = useTranslation()
  const [agreed, setAgreed] = useState('')
  const [invalid, setInvalid] = useState(false)
  const checked = agreed === i18n.language
  const mutation = useRegister()
  const navigate = useNavigate()
  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<Registration>({
    resolver: zodResolver(registerSchema),
  })
  const verification = useVerification('register', watch('email', ''))
  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => {
        if (!checked) {
          setInvalid(true)
          return
        }
        if (!mock && !verification.validate()) return
        mutation.mutate(
          {
            ...values,
            code: verification.code,
            policy: { ...policyInput(i18n.language), adult: true, privacyAcknowledged: true },
          },
          {
            onSuccess: (user) => {
              toast.success(t('created'))
              navigate('/login', { replace: true, state: { email: user.email } })
            },
          },
        )
      })}
    >
      <Field field={register('name')} error={errors.name?.message} autoComplete="name" />
      <Field field={register('email')} error={errors.email?.message} autoComplete="email" />
      {!mock && <CodeField state={verification} busy={mutation.isPending} />}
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
      <PolicyConsent
        checked={checked}
        change={(value) => {
          setAgreed(value ? i18n.language : '')
          setInvalid(false)
        }}
        invalid={invalid}
      />
      {mutation.isError && (
        <span role="alert">{t(verificationError(mutation.error, 'badRegister'))}</span>
      )}
      <button className="primary" disabled={mutation.isPending || verification.pending}>
        {t('register')}
      </button>
    </form>
  )
}
