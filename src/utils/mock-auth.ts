import type { User, Credentials } from '@/views/login/types'
import type { Registration } from '@/views/register/types'
import login from '@/views/login/fake-responses/login-success.json'
import registration from '@/views/register/fake-responses/register-success.json'
const accounts = new Map<string, { user: User; password: string }>()
accounts.set(login.data.user.email, { user: login.data.user as User, password: 'shoppea' })
const session = 'shoppea.demo.user'
export function registerDemo({ name, email, password, role }: Registration) {
  const key = email.toLowerCase()
  if (accounts.has(key)) throw new Error('badRegister')
  const user = { id: 'demo-' + accounts.size, name, email, role }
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
