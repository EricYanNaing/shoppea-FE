export type StoreContact = {
  id: string
  displayName?: string | null
  platform: 'FACEBOOK' | 'MESSENGER' | 'TELEGRAM' | 'LINE' | 'WHATSAPP' | 'INSTAGRAM'
  url: string
  isPrimary: boolean
}
