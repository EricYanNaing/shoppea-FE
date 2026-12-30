# Shoppea FE

React, TypeScript and Vite. Use Node 24 and npm. Run `npm ci` then `npm run dev` to open Home automatically on the first available Vite port. Run `npm test`, `npm run lint` and `npm run build` before shipping. Static hosting needs an index.html fallback for client routes.

## Live development

Run `npm run dev` in shoppea-server and shoppea-FE. Vite forwards /api to the server on port 3000. Open /register, create a test shopper and sign in. Never put credentials in VITE_ variables.

On Vercel, use `VITE_API_BASE_URL=/api/v1` and `VITE_USE_MOCK_API=false`. The API rewrite in vercel.json forwards requests to Render before the React Router fallback handles page refreshes. On Render, include `https://shoppea-fe.vercel.app` in the comma-separated `CORS_ORIGIN` list without a trailing slash so the server accepts storefront POST requests. Redeploy after changing environment variables.

Tests use mock mode. To explicitly enable the demo run `VITE_USE_MOCK_API=true npm run dev`. The alex@example.com demo account only exists in that mode.

Edit the development fixtures in `src/views/home/fake-responses/`. The product and shop files each represent a complete single-page response requested with a large limit. The mock API filters the full dataset and recalculates metadata for each request. Category files contain independent, unpaginated lists. The initial catalog includes 96 products, 24 shops, 51 product categories and 8 shop categories.

Call the functions in `src/views/home/api/homeApi.ts` or use their React Query hooks in `queries/useHome.ts`. UI components should never import fixtures directly.

| Request | Function | Hook |
| --- | --- | --- |
| Product page | `getProducts(params)` | `useProducts(params)` |
| Shop page | `getShops(params)` | `useShops(params)` |
| Category array | `getCategories('products' or 'stores')` | `useCategories(kind)` |
| Shop by slug | `getShop(storeSlug)` | `useShop(storeSlug)` |
| Product by shop and product slugs | `getProduct(storeSlug, productSlug)` | `useProduct(storeSlug, productSlug)` |
| Six newest products | `getNewArrivals()` | `useNewArrivals()` |

List responses include `data` and `meta` with page, limit, total and totalPages. Pages start at 1. The default limit is 10 and maximum is 100. Use `getCategoryList(kind)` for a category response including success and message. Mock requests simulate 120ms latency. Keyword matching uses a literal case-insensitive substring of the name. Live case sensitivity depends on MySQL collation.

```ts
const page = await getProducts({ keyword: 'headphones', category: 'audio', storeId: 'store-1', page: 2, limit: 1 })
const shops = await getShops({ keyword: 'studio', category: 'electronics' })
const product = await getProduct('wave-audio-studio', 'studio-headphones')
```

Reset the page to 1 when changing filters. Product categories and shop categories use different slug sets. Use a shop's ID for product filters and its slug for detail lookups. Invalid list parameters and missing detail records reject with Axios-style errors. Empty searches return a successful page with zero results.

## Product detail

Open a product card or visit `/products/wave-audio-studio/studio-headphones` in mock mode. The public route uses the shop and product slugs. If Home has only a store ID, the detail view resolves the slug through paginated public shop results. The catalog fixture supplies both lists and details. The example under `src/views/product-detail/fake-responses` is a contract test sample.

Guest cart actions on the detail page return to the selected variant and quantity after login. Press Add to cart again after signing in to confirm the selected options.

## Shop details

Shop cards and View Store open `/shops/:storeSlug`. Try `/shops/wave-audio-studio?category=headphones&keyword=studio`. The store slug resolves through `GET /stores/:slug`. Product requests always include the returned store ID, with optional keyword and product category filters.

The image tiles group products by category. For shops with more than one page, a sample of up to 100 items helps populate the filters. Larger shops also use the public category directory for filters until all pages have loaded. Only complete inventories show category counts.

## Marketplace directories

The landing carousel links to `/products` and `/shops`. Both directories use the existing catalog endpoints with `keyword` and `category` URL parameters. The shop spotlight displays a sample of the first page. Recently joined shops follow the server's newest-first order. Merchant banners are informational and have no links.

## Profile, cart and checkout

Use test details only. Profile, cart, checkout and order routes require a signed-in shopper. Live name and email changes use `PATCH /users/me`. Changing the email requires the current password and a new login. The backend saves phone, one replaceable delivery address and cart data per account.

Checkout submits all selected variants once to `POST /orders/checkout` in live mode. Standard delivery is free and THB express adds ฿80 per shop. An interrupted attempt retains its request and retry key in this tab until success or replacement. Only purchased quantities are removed after success.

Open **Profile → My orders** (`/orders`) for the paginated history. Each shop order has its own status, amount and downloadable QR. The confirmation route `/orders/confirmation/:checkoutId` reloads the full checkout. Share each QR or reference with its shop and arrange payment directly.


In **Profile → My orders**, expand a shop order to view its dated status history. The visible list refreshes every minute and on demand. Tracking is read-only and reflects updates from the server. Demo orders remain pending until expiry.
