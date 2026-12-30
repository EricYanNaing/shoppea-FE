import { AxiosError, AxiosHeaders } from 'axios'
import { z } from 'zod'
import type {
  CategoryKind,
  PageResponse,
  Product,
  ProductListParams,
  Shop,
  ShopListParams,
} from '../types'
import productFixture from '../fake-responses/products.json'
import contacts from '../fake-responses/contacts.json'
import shopFixture from '../fake-responses/shops.json'
import productCategories from '../fake-responses/product-categories.json'
import shopCategories from '../fake-responses/shop-categories.json'

const slug = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
const listSchema = z.strictObject({
  page: z.number().int().positive().default(1),
  limit: z.number().int().min(1).max(100).default(10),
  keyword: z.string().trim().max(191).optional(),
  category: slug.max(191).optional(),
})
const productSchema = listSchema.extend({
  category: slug.optional(),
  storeId: z.string().trim().min(1).max(191).optional(),
})

function fail(
  status: number,
  code: string,
  message: string,
  details?: { field: string; message: string }[],
): never {
  const config = { headers: new AxiosHeaders() }
  throw new AxiosError(message, AxiosError.ERR_BAD_REQUEST, config, undefined, {
    status,
    statusText: status === 404 ? 'Not Found' : 'Bad Request',
    config,
    headers: {},
    data: { success: false, message, error: { code, ...(details ? { details } : {}) } },
  })
}
function validate<T>(schema: z.ZodType<T>, input: unknown) {
  const result = schema.safeParse(input)
  if (!result.success)
    fail(
      400,
      'VALIDATION_ERROR',
      'Invalid request input',
      result.error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message })),
    )
  return result.data
}

const shops: Shop[] = shopFixture.data
  .filter((shop) => shop.status === 'ACTIVE')
  .map((shop) => ({
    ...shop,
    contacts: contacts.map((c) => ({
      ...c,
      platform: 'FACEBOOK' as const,
      id: shop.id + '-' + c.id,
    })),
  }))
const activeStores = new Set(shops.map((shop) => shop.id))
const products: Product[] = productFixture.data.filter(
  (product) => product.status === 'ACTIVE' && activeStores.has(product.storeId),
)

// Presentation metadata stays separate from the category API response.
export const categoryCovers = new Map<string, string>()
for (const product of products) {
  for (const { slug } of product.categories) {
    if (!categoryCovers.has(slug)) categoryCovers.set(slug, product.mainImageUrl)
  }
}

function list<T extends Shop | Product>(
  rows: T[],
  params: z.output<typeof productSchema>,
  message: string,
): PageResponse<T> {
  const { page, limit, category, storeId } = params
  const offset = (page - 1) * limit
  if (!Number.isSafeInteger(offset))
    fail(400, 'VALIDATION_ERROR', 'Invalid request input', [
      { field: 'page', message: 'Pagination offset is too large' },
    ])
  const keyword = params.keyword?.toLowerCase()
  const filtered = rows
    .filter(
      (row) =>
        (!keyword || row.name.toLowerCase().includes(keyword)) &&
        (!category || row.categories.some((c) => c.slug === category)) &&
        (!storeId || ('storeId' in row && row.storeId === storeId)),
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id))
  const total = filtered.length
  return {
    success: true,
    message,
    data: structuredClone(filtered.slice(offset, offset + limit)),
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  }
}

export function getProducts(params: ProductListParams) {
  return list(products, validate(productSchema, params), productFixture.message)
}
export function getShops(params: ShopListParams) {
  return list(shops, validate(listSchema, params), shopFixture.message)
}
export function getCategoryList(kind: CategoryKind) {
  const fixture = kind === 'products' ? productCategories : shopCategories
  return { success: true as const, message: fixture.message, data: structuredClone(fixture.data) }
}
export function getShop(storeSlug: string) {
  const { slug } = validate(
    z.object({
      slug: z
        .string()
        .min(1)
        .max(191)
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    }),
    { slug: storeSlug },
  )
  const shop = shops.find((s) => s.slug === slug)
  if (!shop) fail(404, 'STORE_NOT_FOUND', 'Store not found')
  return {
    success: true as const,
    message: 'Store retrieved successfully',
    data: structuredClone(shop),
  }
}
export function getProduct(storeSlug: string, productSlug: string) {
  const field = z.string().trim().min(1).max(191)
  const params = validate(z.object({ storeSlug: field, productSlug: field }), {
    storeSlug,
    productSlug,
  })
  const store = shops.find((s) => s.slug === params.storeSlug)
  const product = products.find((p) => p.storeId === store?.id && p.slug === params.productSlug)
  if (!product) fail(404, 'PRODUCT_NOT_FOUND', 'Product not found')
  return {
    success: true as const,
    message: 'Product retrieved successfully',
    data: structuredClone(product),
  }
}
