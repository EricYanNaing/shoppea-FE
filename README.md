# Shoppea FE

React, TypeScript and Vite. Use Node 24 and npm. Run `npm ci` then `npm run dev` and open http://localhost:5173. Run `npm test`, `npm run lint` and `npm run build` before shipping. Static hosting needs an index.html fallback for client routes.

## Try the demo

Development and tests use mock auth. Open /register for Shopper or /register?role=merchant for Merchant. Register with test details and log in using the same credentials. A built-in shopper is alex@example.com with password shoppea. Demo accounts live in memory until reload. Only the signed-in profile survives a reload in sessionStorage. Never enter real credentials in demo mode.

## API configuration

Copy .env.example to .env.local and set VITE_USE_MOCK_API=false to connect to the server on localhost:3000. Restart Vite. Production defaults to same-origin /api/v1 unless overridden. To preview a demo build explicitly use `VITE_USE_MOCK_API=true npm run build`. Keep secrets out of VITE_ variables.

The cookie client supports login, session lookup, refresh, logout and customer registration. Merchant selection is blocked in live mode because the server creates customers only. Enable it only once the server accepts and validates merchant applications. No store is created by these forms.

## Structure

Each view owns api, components, constants, fake-responses, pages, queries, utils, types.ts and index.ts. Keep requests in api, hooks in queries and response fixtures in fake-responses. The home route is an introductory screen. The catalog, slider content and shopping actions are future work. See DESIGN.md for visual rules.
