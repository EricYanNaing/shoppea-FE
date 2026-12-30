import { useMutation } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { sendCode } from '../api/verificationApi'
import type { Purpose } from '../types'
import { verificationError } from '../utils/verification-helper'
import { loginSchema } from '@/views/login/utils/login-validation'

export function useVerification(purpose: Purpose, address: string, currentPassword?: string) {
  const { i18n } = useTranslation()
  const email = address.trim().toLowerCase()
  const sender = useMutation({ mutationFn: sendCode })
  const [challenge, setChallenge] = useState({ email: '', code: '', until: 0 })
  const [error, setError] = useState('')
  const [seconds, setSeconds] = useState(0)
  const sent = !!email && challenge.email === email
  const code = sent ? challenge.code : ''
  useEffect(() => {
    if (!challenge.until) return
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((challenge.until - Date.now()) / 1000))
      setSeconds(remaining)
      if (!remaining) clearInterval(timer)
    }
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [challenge.until])
  function send() {
    if (!loginSchema.shape.email.safeParse(email).success) return setError('invalidEmail')
    if (purpose === 'change' && !loginSchema.shape.password.safeParse(currentPassword).success)
      return setError('wrongPassword')
    setError('')
    const start = () => {
      setChallenge({ email, code: '', until: Date.now() + 60000 })
      setSeconds(60)
    }
    sender.mutate(
      { purpose, email, language: i18n.language, currentPassword },
      {
        onSuccess: start,
        onError: (err) => {
          const key = verificationError(err)
          if (key === 'codeCooldown') start()
          setError(key)
        },
      },
    )
  }
  function validate() {
    if (code.length === 6) return true
    setError(sent ? 'invalidCode' : 'requestFirst')
    return false
  }
  return {
    purpose,
    code,
    email,
    sent,
    send,
    error,
    validate,
    seconds: sent ? seconds : 0,
    pending: sender.isPending,
    change: (value: string) => {
      setError('')
      setChallenge((prev) => ({ ...prev, code: value.replace(/\D/g, '').slice(0, 6) }))
    },
  }
}
