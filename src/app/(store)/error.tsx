'use client'

import Link from 'next/link'
import { useEffect } from 'react'

export default function StoreError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Storefront error boundary:', error)
    if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
      void import('@sentry/nextjs').then((Sentry) => {
        Sentry.captureException(error)
      })
    }
  }, [error])

  return (
    <section className="min-h-[65vh] flex flex-col items-center justify-center px-4 py-16 bg-[#FBF6F8] text-center">
      <div className="max-w-lg space-y-5">
        <span className="inline-block px-3 py-1 rounded-full bg-white border border-[#E8C4D4]/70 text-xs font-sans font-bold uppercase tracking-widest text-[#6B2D5C]">
          Something Went Wrong
        </span>
        <h1 className="text-3xl sm:text-4xl font-heading font-bold text-[#2B1822]">
          We hit an unexpected snag
        </h1>
        <p className="text-sm sm:text-base text-[#2B1822]/70 font-sans">
          Please try again or return to the LOVIXA home page to continue browsing our botanical hair care collection.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="px-6 py-3 rounded-full bg-[#6B2D5C] text-white text-sm font-sans font-semibold hover:bg-[#57244a] transition-colors cursor-pointer"
          >
            Try again
          </button>
          <Link
            href="/"
            className="px-6 py-3 rounded-full bg-white border border-[#E8C4D4] text-[#2B1822] text-sm font-sans font-semibold hover:bg-[#F5EBF0] transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  )
}
