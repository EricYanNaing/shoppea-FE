export type Credentials = { email: string; password: string }
export type User = {
  id: string
  name: string
  email: string
  role: 'CUSTOMER' | 'MERCHANT' | 'ADMIN'
}
export type ResponseData<T> = { success: true; message: string; data: T }
