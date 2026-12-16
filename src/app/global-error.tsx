'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import './globals.css'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Global root error boundary:', error)
    if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
      void import('@sentry/nextjs').then((Sentry) => {
        Sentry.captureException(error)
      })
    }
  }, [error])

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col items-center justify-center bg-[#FBF6F8] text-[#2B1822] px-4 py-16 antialiased">
        <div className="max-w-lg text-center space-y-5">
          <span className="inline-block px-3 py-1 rounded-full bg-white border border-[#E8C4D4]/70 text-xs font-bold uppercase tracking-widest text-[#6B2D5C]">
            Application Error
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#2B1822]">
            Something went wrong
          </h1>
          <p className="text-sm sm:text-base text-[#2B1822]/70">
            An unexpected error occurred while rendering this page. You can retry or return to the home page.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => reset()}
              className="px-6 py-3 rounded-full bg-[#6B2D5C] text-white text-sm font-semibold hover:bg-[#57244a] transition-colors cursor-pointer"
            >
              Try again
            </button>
            <Link
              href="/"
              className="px-6 py-3 rounded-full bg-white border border-[#E8C4D4] text-[#2B1822] text-sm font-semibold hover:bg-[#F5EBF0] transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </body>
    </html>
  )
}
