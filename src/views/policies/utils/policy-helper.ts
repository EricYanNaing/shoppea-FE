import { policyIds, policyVersion } from '../constants/policies'
import type { Language, PolicyId, PolicyInput } from '../types'
export const languageOf = (lng: string): Language => (lng === 'my' || lng === 'th' ? lng : 'en')
export const policyInput = (lng: string): PolicyInput => ({
  version: policyVersion,
  language: languageOf(lng),
  accepted: true,
})
export const isPolicy = (value: string): value is PolicyId => policyIds.some((id) => id === value)
export const policyPath = (id: PolicyId) => '/policies/' + id
