import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Page Not Found',
  description: 'The requested page could not be found on LOVIXA COSMETIC.',
  robots: { index: false, follow: false },
}

export default function StoreNotFound() {
  return (
    <section className="min-h-[65vh] flex flex-col items-center justify-center px-4 py-16 bg-[#FBF6F8] text-center">
      <div className="max-w-lg space-y-5">
        <span className="inline-block px-3 py-1 rounded-full bg-white border border-[#E8C4D4]/70 text-xs font-sans font-bold uppercase tracking-widest text-[#6B2D5C]">
          404 • Page Not Found
        </span>
        <h1 className="text-3xl sm:text-4xl font-heading font-bold text-[#2B1822]">
          We could not find that page
        </h1>
        <p className="text-sm sm:text-base text-[#2B1822]/70 font-sans">
          The product or page you requested is unavailable or has moved. Explore our herbal hair care essentials below.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/products"
            className="px-6 py-3 rounded-full bg-[#6B2D5C] text-white text-sm font-sans font-semibold hover:bg-[#57244a] transition-colors"
          >
            Browse Hair Care
          </Link>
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
