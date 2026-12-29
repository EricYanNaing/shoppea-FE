import type { User, Credentials } from '@/views/login/types'
import type { Registration } from '@/views/register/types'
import login from '@/views/login/fake-responses/login-success.json'
import registration from '@/views/register/fake-responses/register-success.json'
const accounts = new Map<string, { user: User; password: string }>()
const seed: User =
  JSON.parse(sessionStorage.getItem('shoppea.demo.seed') || 'null') ?? login.data.user
accounts.set(seed.email, { user: seed, password: 'shoppea' })
const session = 'shoppea.demo.user'
export function registerDemo({ name, email, password }: Registration) {
  const key = email.toLowerCase()
  if (accounts.has(key)) throw new Error('badRegister')
  const user: User = { id: 'demo-' + crypto.randomUUID(), name, email, role: 'CUSTOMER' }
  accounts.set(key, { user, password })
  return { ...registration, data: user }
}
export function loginDemo({ email, password }: Credentials) {
  const account = accounts.get(email.toLowerCase())
  if (!account || account.password !== password) throw new Error('badLogin')
  sessionStorage.setItem(session, JSON.stringify(account.user))
  return { ...login, data: { user: account.user } }
}
export function currentDemo(): User | null {
  return JSON.parse(sessionStorage.getItem(session) || 'null')
}
export function logoutDemo() {
  sessionStorage.removeItem(session)
}

export function updateDemo(id: string, name: string, email: string, password: string) {
  const current = currentDemo()
  if (!current || current.id !== id) throw new Error('failed')
  const key = current.email.toLowerCase()
  const account = accounts.get(key)
  if (email !== key) {
    if (!account || account.user.id !== id || account.password !== password)
      throw new Error('wrongPassword')
    if (accounts.has(email)) throw new Error('emailTaken')
    accounts.delete(key)
  }
  const user = { ...current, name, email }
  if (account?.user.id === id) accounts.set(email, { user, password: account.password })
  if (id === login.data.user.id) sessionStorage.setItem('shoppea.demo.seed', JSON.stringify(user))
  if (email !== key) logoutDemo()
  else sessionStorage.setItem(session, JSON.stringify(user))
  return user
}
