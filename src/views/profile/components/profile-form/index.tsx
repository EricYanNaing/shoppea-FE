import { CodeField } from '@/views/verification/components/code-field'
import { useVerification } from '@/views/verification/queries/useVerification'
import { verificationError } from '@/views/verification/utils/verification-helper'
import { mock } from '@/configs/environment'
import { useForm } from 'react-hook-form'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { MapPin, UserRound, Check, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'
import { isAxiosError } from 'axios'
import type { User } from '@/views/login/types'
import type { ProfileValues, Delivery } from '../../types'
import { addressKeys } from '../../constants/profile'
import { useProfile } from '../../queries/useProfile'
import { validPhone } from '../../utils/profile-helper'
import s from './ProfileForm.module.scss'
const autocomplete = {
  name: 'name',
  email: 'email',
  phone: 'tel',
  street: 'street-address',
  city: 'address-level2',
  region: 'address-level1',
  postalCode: 'postal-code',
  country: 'country-name',
  currentPassword: 'current-password',
}
export function ProfileForm({ user, delivery }: { user: User; delivery: Delivery }) {
  const { t } = useTranslation()
  const mutation = useProfile(user)
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const checkout = params.get('from') === 'checkout'
  const {
    register,
    watch,
    setValue,
    reset,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<ProfileValues>({
    defaultValues: {
      name: user.name,
      email: user.email,
      phone: delivery.phone,
      currentPassword: '',
      street: '',
      city: '',
      region: '',
      postalCode: '',
      country: '',
      ...delivery.address,
    },
  })
  const verification = useVerification('change', watch('email'), watch('currentPassword'))
  const changed = watch('email').trim().toLowerCase() !== user.email.toLowerCase()
  const hasAddress = watch([...addressKeys]).some((value) => value.trim())
  function field(key: keyof ProfileValues, type = 'text') {
    const error = errors[key]?.message
    return (
      <label className={s.field} key={key}>
        <span>{t(key)}</span>
        <input
          {...register(key)}
          type={type}
          autoComplete={autocomplete[key]}
          maxLength={key === 'phone' ? 28 : 191}
          aria-invalid={!!error}
          aria-label={t(key)}
        />
        {error && <span role="alert">{t(error)}</span>}
      </label>
    )
  }
  const submit = handleSubmit((raw) => {
    const values = {
      ...raw,
      name: raw.name.trim(),
      email: raw.email.trim().toLowerCase(),
      phone: raw.phone.trim(),
    }
    for (const key of addressKeys) values[key] = values[key].trim()
    if (values.name.length < 3)
      return setError('name', { message: 'invalidName' }, { shouldFocus: true })
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email))
      return setError('email', { message: 'invalidEmail' }, { shouldFocus: true })
    if (changed && !values.currentPassword)
      return setError('currentPassword', { message: 'required' }, { shouldFocus: true })
    if (!validPhone(values.phone) || (checkout && !values.phone))
      return setError('phone', { message: 'invalidPhone' }, { shouldFocus: true })
    if (hasAddress || checkout)
      for (const key of ['street', 'city', 'country'] as const)
        if (!values[key]) return setError(key, { message: 'required' }, { shouldFocus: true })
    if (changed && !mock && !verification.validate()) return
    mutation.mutate(
      { ...values, code: verification.code },
      {
        onSuccess: ({ reauth }) => {
          toast.success(t(reauth ? 'signInAgain' : 'profileSaved'))
          if (reauth) {
            navigate('/login', {
              replace: true,
              state: { email: values.email, returnTo: checkout ? '/checkout' : '/profile' },
            })
            return
          }
          reset({ ...values, currentPassword: '' })
          if (checkout) navigate('/checkout', { replace: true })
        },
        onError: (error) => {
          const code = isAxiosError(error) ? error.response?.data?.error?.code : error.message
          if (code === 'wrongPassword' || code === 'INVALID_CREDENTIALS')
            setError('currentPassword', { message: 'wrongPassword' })
          else if (code === 'emailTaken' || code === 'EMAIL_ALREADY_IN_USE')
            setError('email', { message: 'emailTaken' })
          else toast.error(t(verificationError(error)))
        },
      },
    )
  })
  return (
    <form noValidate onSubmit={submit} className={s.form}>
      <section>
        <h2>
          <UserRound />
          {t('contact')}
        </h2>
        <div className={s.fields}>
          {field('name')}
          {field('phone', 'tel')}
          <div className={s.wide}>{field('email', 'email')}</div>
          {changed && (
            <div className={s.wide}>
              {field('currentPassword', 'password')}
              <p>{t('emailHint')}</p>
              {!mock && <CodeField state={verification} busy={mutation.isPending} />}
            </div>
          )}
        </div>
      </section>
      <section>
        <h2>
          <MapPin />
          {t('deliveryAddress')}
        </h2>
        <p>{t('singleAddress')}</p>
        <div className={s.fields}>
          <div className={s.wide}>{field('street')}</div>
          {addressKeys.slice(1).map((key) => field(key))}
        </div>
        {hasAddress && !checkout && (
          <button
            type="button"
            onClick={() => addressKeys.forEach((key) => setValue(key, '', { shouldDirty: true }))}
          >
            <Trash2 size={16} />
            {t('removeAddress')}
          </button>
        )}
      </section>
      <p>{t(mock ? 'deliveryDemo' : 'deliveryLocal')}</p>
      <div className={s.actions}>
        <button
          type="button"
          className="secondary"
          disabled={mutation.isPending}
          onClick={() => (checkout ? navigate('/checkout', { replace: true }) : reset())}
        >
          {t('cancel')}
        </button>
        <button
          className="primary"
          disabled={(!isDirty && !checkout) || mutation.isPending || verification.pending}
        >
          <Check size={18} />
          {t(checkout ? 'saveReturn' : 'saveProfile')}
        </button>
      </div>
    </form>
  )
}
