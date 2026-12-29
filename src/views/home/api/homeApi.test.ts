import { expect, test } from 'vitest'
import {
  getCategories,
  getCategoryList,
  getNewArrivals,
  getProduct,
  getProducts,
  getShop,
  getShops,
} from './homeApi'

test('catalog relationships match the public response shape', async () => {
  const [products, shops, pc, sc] = await Promise.all([
    getProducts({ limit: 100 }),
    getShops({ limit: 100 }),
    getCategoryList('products'),
    getCategoryList('stores'),
  ])
  expect(pc).not.toHaveProperty('meta')
  expect(sc).not.toHaveProperty('meta')
  expect(products.data.length).toBeGreaterThan(60)
  expect(shops.data.length).toBeGreaterThan(20)
  const stores = new Map(shops.data.map((shop) => [shop.id, shop]))
  expect(stores.size).toBe(shops.data.length)
  for (const shop of shops.data) {
    expect(shop.status).toBe('ACTIVE')
    expect(shop).not.toHaveProperty('ownerId')
    for (const category of shop.categories) expect(sc.data).toContainEqual(category)
    expect(products.data.filter((p) => p.storeId === shop.id).length).toBeGreaterThanOrEqual(4)
  }
  for (const product of products.data) {
    expect(stores.has(product.storeId)).toBe(true)
    expect(product.status).toBe('ACTIVE')
    expect(product).not.toHaveProperty('store')
    for (const category of product.categories) expect(pc.data).toContainEqual(category)
    for (const variant of product.variants) {
      expect(variant.isActive).toBe(true)
      expect(variant).not.toHaveProperty('inventory')
      expect(variant.regularPriceMinor).toBe(variant.priceMinor ?? product.priceMinor)
      expect(variant.availableQuantity).toBeGreaterThanOrEqual(0)
    }
  }
  for (const [categories, rows] of [
    [pc.data, products.data],
    [sc.data, shops.data],
  ] as const) {
    expect(categories.map((c) => c.name)).toEqual(categories.map((c) => c.name).sort())
    for (const category of categories)
      expect(rows.some((row) => row.categories.some((c) => c.id === category.id))).toBe(true)
  }
})

test('page slices cover the entire catalog exactly once in newest-first order', async () => {
  const first = await getProducts()
  expect(first.meta).toEqual({ page: 1, limit: 10, total: 96, totalPages: 10 })
  const pages = await Promise.all(
    Array.from({ length: 10 }, (_, i) => getProducts({ page: i + 1 })),
  )
  const all = pages.flatMap((p) => p.data)
  expect(new Set(all.map((p) => p.id)).size).toBe(96)
  expect(all.map((p) => p.createdAt)).toEqual(
    all
      .map((p) => p.createdAt)
      .sort()
      .reverse(),
  )
  expect(pages.at(-1)?.data).toHaveLength(6)
  expect(await getNewArrivals()).toEqual(all.slice(0, 6))
  expect((await getShops({ page: 3 })).data).toHaveLength(4)
  expect((await getProducts({ page: 11 })).data).toEqual([])
})

test('filters apply to names, category slugs and store IDs before pagination', async () => {
  const [items, shops, categories] = await Promise.all([
    getProducts({
      keyword: '  HEADphones ',
      category: ' Audio ',
      storeId: 'store-1',
      limit: 1,
      page: 2,
    }),
    getShops({ keyword: ' STUDIO ', category: 'ELECTRONICS', limit: 1, page: 2 }),
    getCategories('products'),
  ])
  expect(items.meta).toEqual({ page: 2, limit: 1, total: 2, totalPages: 2 })
  expect(items.data[0].name).toBe('Over-Ear Headphones')
  expect(shops.meta.total).toBe(2)
  expect(shops.data[0].name).toBe('Lightbox Studio')
  expect(categories.map((c) => c.slug)).toContain('audio')
  const empty = await getProducts({ keyword: '%' })
  expect(empty.data).toEqual([])
  expect(empty.meta.totalPages).toBe(0)
  expect((await getShops({ category: 'audio' })).data).toEqual([])
})

test('public detail endpoints scope products to their shop', async () => {
  const [shop, product] = await Promise.all([
    getShop('wave-audio-studio'),
    getProduct('wave-audio-studio', 'studio-headphones'),
  ])
  expect(product.data.storeId).toBe(shop.data.id)
  await expect(getProduct('echo-sound-lab', 'studio-headphones')).rejects.toMatchObject({
    response: { status: 404, data: { success: false, error: { code: 'PRODUCT_NOT_FOUND' } } },
  })
  await expect(getShop('missing-shop')).rejects.toMatchObject({
    response: { status: 404, data: { error: { code: 'STORE_NOT_FOUND' } } },
  })
})

test('malformed list requests return validation errors', async () => {
  await Promise.all(
    [
      getProducts({ page: 0 }),
      getProducts({ limit: 101 }),
      getShops({ category: 'not a slug' }),
      getShops({ page: Number.MAX_SAFE_INTEGER }),
    ].map((request) =>
      expect(request).rejects.toMatchObject({
        response: { status: 400, data: { success: false, error: { code: 'VALIDATION_ERROR' } } },
      }),
    ),
  )
})
