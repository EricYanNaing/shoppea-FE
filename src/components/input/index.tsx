import type { UseFormRegisterReturn } from 'react-hook-form'
import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
export function Field({
  field,
  error,
  autoComplete,
}: {
  field: UseFormRegisterReturn
  error?: string
  autoComplete: string
}) {
  const { name } = field
  const { t } = useTranslation()
  const [visible, setVisible] = useState(false)
  const secret = autoComplete.endsWith('password')
  return (
    <div className="field">
      <label htmlFor={name}>{t(name)}</label>
      <div className="control">
        <input
          {...field}
          id={name}
          aria-invalid={!!error}
          aria-describedby={error ? name + '-error' : undefined}
          type={secret && !visible ? 'password' : name === 'email' ? 'email' : 'text'}
          autoComplete={autoComplete}
        />
        {secret && (
          <button
            type="button"
            aria-label={t(visible ? 'hide' : 'show') + ' · ' + t(name)}
            onClick={() => setVisible(!visible)}
          >
            {visible ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        )}
      </div>
      {error && (
        <span role="alert" id={name + '-error'}>
          {t(error)}
        </span>
      )}
    </div>
  )
}
