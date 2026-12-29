import { lazy } from 'react'
import { Navigate } from 'react-router-dom'
import { MainLayout } from '@/layouts/main-layout'
import { AuthLayout } from '@/layouts/auth-layout'
import { HomePage } from '@/views/home'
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
        element: <AuthLayout />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]
