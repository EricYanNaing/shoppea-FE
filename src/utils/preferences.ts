export type Choice = 'essential' | 'all'
export function cookieChoice(): Choice | undefined {
  const stored = document.cookie
    .split('; ')
    .find((pair) => pair.startsWith('shoppea_consent='))
    ?.split('=')[1]
  return stored === 'essential' || stored === 'all' ? stored : undefined
}
export function rememberLanguage(language: string) {
  try {
    if (cookieChoice() === 'all') localStorage.setItem('language', language)
    else localStorage.removeItem('language')
  } catch {
    // The current language still works when browser storage is disabled.
  }
}
export function initialLanguage() {
  const requested = new URLSearchParams(location.search).get('lang')
  if (
    location.pathname.startsWith('/policies/') &&
    requested &&
    ['en', 'my', 'th'].includes(requested)
  )
    return requested
  try {
    if (cookieChoice() === 'all') return localStorage.getItem('language') || 'en'
  } catch {
    return 'en'
  }
  return 'en'
}
export function saveChoice(choice: Choice, language: string) {
  document.cookie =
    'shoppea_consent=' +
    choice +
    '; Path=/; SameSite=Lax; Max-Age=15552000' +
    (location.protocol === 'https:' ? '; Secure' : '')
  rememberLanguage(language)
}
