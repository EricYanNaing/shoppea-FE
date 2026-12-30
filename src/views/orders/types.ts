import type { StoreContact } from '@/types/store-contact'
export type OrderSummary = {
  store?: { contacts: StoreContact[] }
  id: string
  storeName: string
  storeId: string
  status:
    | 'PENDING'
    | 'CONFIRMED'
    | 'PREPARING'
    | 'SHIPPED'
    | 'DELIVERED'
    | 'COMPLETED'
    | 'REJECTED'
    | 'CANCELLED'
    | 'EXPIRED'
  paymentStatus: 'UNPAID' | 'PAID' | 'REFUNDED'
  currency: string
  subtotalMinor: number
  shippingMinor: number
  shippingMethod: 'STANDARD' | 'EXPRESS'
  totalMinor: number
  createdAt: string
  updatedAt: string
  expiresAt: string
}
export type OrderEvent = Pick<OrderSummary, 'status' | 'paymentStatus' | 'createdAt'>
export type OrderDetail = OrderSummary & {
  history: OrderEvent[]
  items: {
    variantId: string
    productName: string
    variantLabel: string
    imageUrl: string | null
    unitPriceMinor: number
    quantity: number
  }[]
  address: {
    name: string
    phone: string
    street: string
    city: string
    country: string
    region: string | null
    postalCode: string | null
    notes: string | null
  }
}
export type Checkout = {
  id: string
  createdAt: string
  currency: string
  totalMinor: number
  orders: OrderDetail[]
}
export type OrderList = {
  data: OrderSummary[]
  meta: { page: number; limit: number; total: number; totalPages: number }
}
