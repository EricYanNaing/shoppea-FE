import { lazy, Suspense } from 'react'
import { Navigate } from 'react-router-dom'
import { MainLayout } from '@/layouts/main-layout'
import { AuthLayout } from '@/layouts/auth-layout'
import { HomePage } from '@/views/home'
import { productRoute, unresolvedRoute } from '@/views/product-detail/constants/product-detail'
import { shopRoute } from '@/views/shop-detail/constants/shop-detail'
import { AccountLayout } from '@/layouts/account-layout'
const Policies = lazy(() => import('@/views/policies'))
const MyOrders = lazy(() => import('@/views/orders/pages/MyOrdersPage'))
const Confirmation = lazy(() => import('@/views/orders/pages/OrderConfirmationPage'))
const Cart = lazy(() => import('@/views/cart'))
const Checkout = lazy(() => import('@/views/checkout'))
const Profile = lazy(() => import('@/views/profile'))
const Shops = lazy(() => import('@/views/directory/pages/ShopsPage'))
const Products = lazy(() => import('@/views/directory/pages/ProductsPage'))
const Store = lazy(() => import('@/views/shop-detail').then((m) => ({ default: m.ShopDetailPage })))
const Detail = lazy(() =>
  import('@/views/product-detail').then((m) => ({ default: m.ProductDetailPage })),
)
const ForgotPasswordPage = lazy(() => import('@/views/verification'))
const LoginPage = lazy(() => import('@/views/login').then((m) => ({ default: m.LoginPage })))
const RegisterPage = lazy(() =>
  import('@/views/register').then((m) => ({ default: m.RegisterPage })),
)
export const routes = [
  {
    element: <MainLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      {
        path: '/policies/:document?',
        element: (
          <Suspense fallback={<progress />}>
            <Policies />
          </Suspense>
        ),
      },
      {
        element: <AccountLayout />,
        children: [
          { path: '/profile/policies', element: <Policies history /> },
          { path: '/profile', element: <Profile /> },
          { path: '/cart', element: <Cart /> },
          { path: '/orders', element: <MyOrders /> },
          { path: '/orders/confirmation/:checkoutId', element: <Confirmation /> },
          { path: '/checkout', element: <Checkout /> },
        ],
      },
      {
        path: '/products',
        element: (
          <Suspense fallback={<progress />}>
            <Products />
          </Suspense>
        ),
      },
      {
        path: '/shops',
        element: (
          <Suspense fallback={<progress />}>
            <Shops />
          </Suspense>
        ),
      },
      {
        path: shopRoute,
        element: (
          <Suspense fallback={<progress />}>
            <Store />
          </Suspense>
        ),
      },
      ...[productRoute, unresolvedRoute].map((path) => ({
        path,
        element: (
          <Suspense fallback={<progress />}>
            <Detail />
          </Suspense>
        ),
      })),
      {
        element: <AuthLayout />,
        children: [
          { path: '/forgot-password', element: <ForgotPasswordPage /> },
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]
