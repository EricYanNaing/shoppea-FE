import { getShops } from '@/views/home/api/homeApi'
export function getProductShops() {
  return getShops({ limit: 100 })
}
