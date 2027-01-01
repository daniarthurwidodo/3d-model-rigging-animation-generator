import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ConfigProvider } from 'antd'
import type { ReactNode } from 'react'
import { usePrefersDark } from '~/hooks/use_prefers_dark'
import { buildTheme } from '~/lib/theme'

const queryClient = new QueryClient()

interface AppProvidersProps {
  children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  const isDark = usePrefersDark()
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider theme={buildTheme(isDark)}>{children}</ConfigProvider>
    </QueryClientProvider>
  )
}
