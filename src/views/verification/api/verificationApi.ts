import { client } from '@/configs/axios'
import { paths } from '../constants/verification'
import type { CodeRequest, ResetInput } from '../types'

export async function sendCode({ purpose, ...body }: CodeRequest) {
  await client.post(paths[purpose], body)
}
export async function resetPassword(input: ResetInput) {
  await client.post('/auth/reset-password', input)
}
