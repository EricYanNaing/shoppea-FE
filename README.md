# Shoppea FE

React, TypeScript and Vite. Use Node 24 and npm. Run `npm ci` then `npm run dev` to open Home automatically on the first available Vite port. Run `npm test`, `npm run lint` and `npm run build` before shipping. Static hosting needs an index.html fallback for client routes.

## Try the demo

Development and tests use mock auth. Open /register for Shopper or /register?role=merchant for Merchant. Register with test details and log in using the same credentials. A built-in shopper is alex@example.com with password shoppea. Demo accounts live in memory until reload. Only the signed-in profile survives a reload in sessionStorage. Never enter real credentials in demo mode.

## API configuration

Copy .env.example to .env.local and set VITE_USE_MOCK_API=false to connect to the server on localhost:3000. Restart Vite. Production defaults to same-origin /api/v1 unless overridden. To preview a demo build explicitly use `VITE_USE_MOCK_API=true npm run build`. Keep secrets out of VITE_ variables.

The cookie client supports login, session lookup, refresh, logout and customer registration. Merchant selection is blocked in live mode because the server creates customers only. Enable it only once the server accepts and validates merchant applications. No store is created by these forms.

## Structure

Each view owns api, components, constants, fake-responses, pages, queries, utils, types.ts and index.ts. Keep requests in api, hooks in queries and response fixtures in fake-responses. Home lists shops and products publicly. Submit a search with Enter or the search icon to match names in both lists. Product and shop categories filter independently. Selecting a shop opens its complete inventory on Home. Remove the shop filter to return to all products. Home keeps filters in the URL and automatically loads 12 more products within 520px of the bottom. Shop cards load in batches of 12 near the end of the horizontal slider. Each visible shop previews up to three products. Product cards use the first 100 public shops to resolve shop names, falling back to the category if the shop is outside this directory. Guest profile and cart clicks open login. Signed-in cart clicks show a coming-soon message. For live API development, include the actual frontend origin in the server CORS_ORIGIN list. See DESIGN.md for visual rules.

## Public catalog API

Edit the development fixtures in `src/views/home/fake-responses/`. The product and shop files each represent a complete single-page response requested with a large limit. The mock API filters the full dataset and recalculates metadata for each request. Category files contain independent, unpaginated lists. The initial catalog includes 96 products, 24 shops, 12 product categories and 8 shop categories.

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
