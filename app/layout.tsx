import { Suspense } from 'react'
import type { Metadata } from 'next'
import './globals.css'
import { ThemeProvider } from '@/context/theme'
import { AuthProvider } from '@/context/auth'
import DisclaimerBanner from '@/components/DisclaimerBanner'
import PortfolioBar from '@/components/PortfolioBar'


export const metadata: Metadata = {
  title: 'Test Automation Skeleton — AI-Generated Framework Scaffolds',
  description: 'Describe your stack and get a production-ready test automation framework: folder structure, config, sample tests, helpers, and CI pipeline.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning style={{ background: 'var(--bg-base)', color: 'var(--text-primary)', minHeight: '100vh' }}>
        <Suspense fallback={null}><PortfolioBar /></Suspense>
        <ThemeProvider><AuthProvider><DisclaimerBanner />{children}</AuthProvider></ThemeProvider>
      <Suspense fallback={null}><PortfolioBar /></Suspense></body>
    </html>
  )
}
