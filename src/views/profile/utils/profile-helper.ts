import { addressKeys } from '../constants/profile'
import type { Address, ProfileValues, Delivery } from '../types'
export function formatAddress(address: Address) {
  return addressKeys
    .map((k) => address[k])
    .filter(Boolean)
    .join(', ')
}
export function deliveryFrom(values: ProfileValues): Delivery {
  const { street, city, region, postalCode, country, phone } = values
  const address = { street, city, region, postalCode, country }
  return { phone, address: addressKeys.some((k) => address[k]) ? address : null }
}
export function validPhone(value: string) {
  return !value || (/^\+?[0-9 ()-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, '')))
}
