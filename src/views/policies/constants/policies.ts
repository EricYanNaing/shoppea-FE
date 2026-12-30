export const policyVersion = '1.0'
export const policyIds = [
  'terms',
  'privacy',
  'cookies',
  'returns',
  'merchant',
  'prohibited',
  'safety',
] as const
export const business = {
  name: import.meta.env.VITE_BUSINESS_NAME || 'Shoppea',
  address: import.meta.env.VITE_BUSINESS_ADDRESS,
  country: 'Thailand',
  support: import.meta.env.VITE_SUPPORT_EMAIL || 'shoppeahub97@gmail.com',
  privacy:
    import.meta.env.VITE_PRIVACY_EMAIL ||
    import.meta.env.VITE_SUPPORT_EMAIL ||
    'shoppeahub97@gmail.com',
}
