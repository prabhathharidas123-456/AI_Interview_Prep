import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from '@/components/ui/toaster'
import { AuthProvider } from '@/components/auth-provider'
import { ErrorBoundary } from '@/components/error-boundary'
import { Suspense } from 'react'
import Loading from '@/components/loading'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'CodePrep AI - Master Your Coding Interviews',
  description: 'AI-powered coding interview preparation with personalized questions and real-time feedback',
  keywords: 'coding interview, programming, AI, practice, preparation',
  authors: [{ name: 'CodePrep AI Team' }],
  viewport: 'width=device-width, initial-scale=1',
  robots: 'index, follow',
    generator: 'v0.dev'
}

// Add this for static export compatibility
export const dynamic = 'force-static'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <ErrorBoundary>
            <AuthProvider>
              <Suspense fallback={<Loading />}>
                <div className="min-h-screen">
                  {children}
                </div>
              </Suspense>
            </AuthProvider>
            <Toaster />
          </ErrorBoundary>
        </ThemeProvider>
      </body>
    </html>
  )
}
