import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/configs/query-client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'sonner'
import type { PropsWithChildren } from 'react'
export function AppProviders({ children }: PropsWithChildren) {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{children}</BrowserRouter>
      <Toaster position="top-center" richColors />
    </QueryClientProvider>
  )
}
