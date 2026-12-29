import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/configs/query-client'
import { BrowserRouter } from 'react-router-dom'
import { Notifications } from '@/components/notifications'
import type { PropsWithChildren } from 'react'
export function AppProviders({ children }: PropsWithChildren) {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{children}</BrowserRouter>
      <Notifications />
    </QueryClientProvider>
  )
}
