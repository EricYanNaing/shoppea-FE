import type { policyIds, policyVersion } from './constants/policies'
export type PolicyId = (typeof policyIds)[number]
export type Language = 'en' | 'th' | 'my'
export type PolicyInput = { version: typeof policyVersion; language: Language; accepted: true }
export type AccountPolicy = PolicyInput & { adult: true; privacyAcknowledged: true }
export type Acceptance = {
  id: string
  version: string
  language: Language
  context: 'REGISTRATION' | 'CHECKOUT' | 'MERCHANT'
  documents: PolicyId[]
  acceptedAt: string
  checkoutId: string | null
}
export type HistoryPage = { data: Acceptance[]; meta: { totalPages: number } }
export type Documents = Record<PolicyId, string[][]>
