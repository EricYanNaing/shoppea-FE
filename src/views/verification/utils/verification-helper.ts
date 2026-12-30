import { isAxiosError } from 'axios'
const messages: Record<string, string> = {
  INVALID_CODE: 'invalidCode',
  EMAIL_UNAVAILABLE: 'mailUnavailable',
  RATE_LIMITED: 'codeLimit',
  CODE_COOLDOWN: 'codeCooldown',
  EMAIL_ALREADY_IN_USE: 'emailTaken',
  INVALID_CREDENTIALS: 'wrongPassword',
}
export function verificationError(error: unknown, fallback = 'failed') {
  return isAxiosError(error) ? (messages[error.response?.data?.error?.code] ?? fallback) : fallback
}
