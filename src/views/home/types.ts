import type { StoreContact } from '@/types/store-contact'
import type { categoryKinds } from './constants/home'

export type CategoryKind = (typeof categoryKinds)[number]
export type Category = { cover?: string; id: string; name: string; slug: string }

type Listing = {
  id: string
  name: string
  slug: string
  description: string | null
  status: string
  createdAt: string
  updatedAt: string
  categories: Category[]
}

export type Shop = Listing & {
  contacts?: StoreContact[]
  logoUrl: string | null
  bannerUrl: string | null
}

export type ProductVariant = {
  id: string
  label: string
  options: Partial<Record<string, string>>
  sku: string | null
  priceMinor: number | null
  imageUrl: string | null
  isActive: boolean
  regularPriceMinor: number
  isOnSale: boolean
  salePriceMinor: number | null
  availableQuantity: number
}
export type Product = Listing & {
  storeId: string
  priceMinor: number
  currency: string
  mainImageUrl: string
  galleryImageUrls: string[]
  discountPercent: number | null
  saleStartsAt: string | null
  saleEndsAt: string | null
  isOnSale: boolean
  variants: ProductVariant[]
}

export type ShopListParams = { page?: number; limit?: number; keyword?: string; category?: string }
export type ProductListParams = ShopListParams & { storeId?: string }
export type CatalogResponse<T> = { success: true; message: string; data: T }
export type PageResponse<T> = CatalogResponse<T[]> & {
  meta: { page: number; limit: number; total: number; totalPages: number }
}
