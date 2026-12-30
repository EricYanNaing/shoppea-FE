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
    handleSubmit,
    formState: { errors },
  } = useForm<Registration>({
    resolver: zodResolver(registerSchema),
  })
  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => {
        if (!checked) {
          setInvalid(true)
          return
        }
        mutation.mutate(
          {
            ...values,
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
      {mutation.isError && <span role="alert">{t('badRegister')}</span>}
      <button className="primary" disabled={mutation.isPending}>
        {t('register')}
      </button>
    </form>
  )
}
