import React from 'react'

export function SkeletonBox({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`skeleton-shimmer rounded-xl ${className}`} />
}

export function HomePageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading LOVIXA homepage" className="bg-[#FBF6F8] min-h-screen">
      {/* Hero Banner Skeleton */}
      <div className="w-full h-[460px] sm:h-[540px] md:h-[600px] bg-[#2B1822]/10 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
          <div className="max-w-xl w-full space-y-4">
            <SkeletonBox className="h-6 w-52 rounded-full" />
            <SkeletonBox className="h-10 sm:h-12 w-full max-w-lg" />
            <SkeletonBox className="h-10 sm:h-12 w-3/4" />
            <SkeletonBox className="h-4 w-full max-w-md" />
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <SkeletonBox className="h-11 w-44 rounded-full" />
              <SkeletonBox className="h-11 w-44 rounded-full" />
            </div>
          </div>
        </div>
      </div>

      {/* Trust Bar Skeleton */}
      <div className="border-y border-[#E8C4D4]/50 py-5 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <SkeletonBox className="w-10 h-10 rounded-full shrink-0" />
              <div className="space-y-1.5 flex-1">
                <SkeletonBox className="h-3.5 w-28" />
                <SkeletonBox className="h-2.5 w-20" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Collection Section Skeleton */}
      <div className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-10 flex flex-col items-center">
          <SkeletonBox className="h-3.5 w-44 rounded-full" />
          <SkeletonBox className="h-8 w-72 sm:w-96" />
          <SkeletonBox className="h-4 w-64 sm:w-80" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-[#E8C4D4]/60 p-3 space-y-3">
              <SkeletonBox className="aspect-square w-full rounded-xl" />
              <SkeletonBox className="h-4 w-4/5" />
              <SkeletonBox className="h-3.5 w-1/2" />
              <SkeletonBox className="h-10 w-full rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function ProductsCatalogSkeleton({ showBanner = true }: { showBanner?: boolean }) {
  return (
    <div aria-busy="true" aria-label="Loading products" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 bg-white">
      {showBanner && (
        <div className="mb-8">
          <SkeletonBox className="h-48 sm:h-60 w-full rounded-2xl" />
        </div>
      )}

      {/* Category Pills */}
      <div className="flex flex-wrap justify-center gap-2 mb-8">
        {Array.from({ length: 5 }).map((_, i) => (
          <SkeletonBox key={i} className="h-8 w-28 rounded-full" />
        ))}
      </div>

      {/* Sidebar + Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="hidden lg:block lg:col-span-3 space-y-4">
          <SkeletonBox className="h-10 w-full rounded-full" />
          <SkeletonBox className="h-44 w-full rounded-2xl" />
          <SkeletonBox className="h-36 w-full rounded-2xl" />
        </div>
        <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-[#E8C4D4]/60 p-3 space-y-3">
              <SkeletonBox className="aspect-square w-full rounded-xl" />
              <SkeletonBox className="h-4 w-4/5" />
              <SkeletonBox className="h-3.5 w-1/2" />
              <SkeletonBox className="h-10 w-full rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function ProductDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading product details" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 bg-white">
      <SkeletonBox className="h-4 w-56 mb-6" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-6 space-y-3">
          <SkeletonBox className="aspect-square w-full rounded-2xl" />
          <div className="grid grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonBox key={i} className="aspect-square w-full rounded-xl" />
            ))}
          </div>
        </div>
        <div className="lg:col-span-6 space-y-5">
          <SkeletonBox className="h-5 w-36 rounded-full" />
          <SkeletonBox className="h-9 w-full max-w-md" />
          <SkeletonBox className="h-5 w-40" />
          <SkeletonBox className="h-8 w-32" />
          <div className="space-y-2 pt-2">
            <SkeletonBox className="h-4 w-full" />
            <SkeletonBox className="h-4 w-5/6" />
          </div>
          <div className="flex gap-3 pt-2">
            <SkeletonBox className="h-12 flex-1 rounded-full" />
            <SkeletonBox className="h-12 flex-1 rounded-full" />
          </div>
          <div className="space-y-3 pt-4">
            <SkeletonBox className="h-14 w-full rounded-2xl" />
            <SkeletonBox className="h-14 w-full rounded-2xl" />
            <SkeletonBox className="h-14 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function BlogListSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading articles" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 bg-[#FBF6F8]">
      <SkeletonBox className="h-48 sm:h-60 w-full rounded-2xl mb-8" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-[#E8C4D4]/60 p-4 space-y-3">
            <SkeletonBox className="aspect-square w-full rounded-xl" />
            <SkeletonBox className="h-4 w-24 rounded-full" />
            <SkeletonBox className="h-6 w-full" />
            <SkeletonBox className="h-4 w-5/6" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function BlogPostSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading article" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-[#FBF6F8] space-y-6">
      <SkeletonBox className="h-4 w-48" />
      <SkeletonBox className="h-10 w-full max-w-2xl" />
      <SkeletonBox className="h-4 w-64" />
      <SkeletonBox className="aspect-square max-w-xl mx-auto w-full rounded-2xl" />
      <div className="bg-white rounded-2xl border border-[#E8C4D4]/60 p-6 sm:p-10 space-y-3">
        <SkeletonBox className="h-4 w-full" />
        <SkeletonBox className="h-4 w-11/12" />
        <SkeletonBox className="h-4 w-4/5" />
        <SkeletonBox className="h-4 w-full" />
      </div>
    </div>
  )
}

export function EditorialPageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading page" className="bg-[#FBF6F8] min-h-[75vh] py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <SkeletonBox className="h-48 sm:h-60 w-full rounded-2xl" />
      </div>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="bg-white rounded-2xl border border-[#E8C4D4]/60 p-6 sm:p-10 space-y-4">
          <SkeletonBox className="h-6 w-56" />
          <SkeletonBox className="h-4 w-full" />
          <SkeletonBox className="h-4 w-11/12" />
          <SkeletonBox className="h-4 w-4/5" />
        </div>
        <div className="bg-white rounded-2xl border border-[#E8C4D4]/60 p-6 sm:p-10 space-y-4">
          <SkeletonBox className="h-6 w-48" />
          <SkeletonBox className="h-4 w-full" />
          <SkeletonBox className="h-4 w-5/6" />
        </div>
      </div>
    </div>
  )
}

export function OrdersListSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading orders" className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="bg-[#FBF6F8] rounded-2xl border border-[#E8C4D4]/60 p-5 space-y-3">
          <div className="flex flex-wrap justify-between gap-2">
            <SkeletonBox className="h-5 w-40" />
            <SkeletonBox className="h-5 w-24 rounded-full" />
          </div>
          <SkeletonBox className="h-4 w-64" />
          <SkeletonBox className="h-14 w-full rounded-xl" />
        </div>
      ))}
    </div>
  )
}

export function AccountPageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading account" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 bg-white min-h-[75vh] space-y-8">
      <SkeletonBox className="h-44 sm:h-52 w-full rounded-2xl" />
      <div className="flex gap-3">
        <SkeletonBox className="h-10 w-28 rounded-full" />
        <SkeletonBox className="h-10 w-28 rounded-full" />
        <SkeletonBox className="h-10 w-28 rounded-full" />
      </div>
      <OrdersListSkeleton />
    </div>
  )
}

export function CartSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading cart" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-white min-h-[70vh]">
      <SkeletonBox className="h-9 w-48 mb-6" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-[#E8C4D4]/60 p-4 flex gap-4">
              <SkeletonBox className="w-24 h-24 rounded-xl shrink-0" />
              <div className="flex-1 space-y-2.5">
                <SkeletonBox className="h-5 w-3/4" />
                <SkeletonBox className="h-4 w-32" />
                <SkeletonBox className="h-8 w-28 rounded-full" />
              </div>
            </div>
          ))}
        </div>
        <div className="lg:col-span-4">
          <SkeletonBox className="h-72 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  )
}

export function CheckoutSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading checkout" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-[#FBF6F8] min-h-[70vh]">
      <SkeletonBox className="h-8 w-52 mb-6" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E8C4D4]/60 p-6 space-y-4">
          <SkeletonBox className="h-6 w-44" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SkeletonBox className="h-11 w-full rounded-xl" />
            <SkeletonBox className="h-11 w-full rounded-xl" />
          </div>
          <SkeletonBox className="h-11 w-full rounded-xl" />
          <SkeletonBox className="h-11 w-full rounded-xl" />
          <SkeletonBox className="h-12 w-full rounded-full" />
        </div>
        <div className="lg:col-span-5">
          <SkeletonBox className="h-80 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  )
}

export function AuthFormSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading form" className="min-h-[70vh] flex items-center justify-center px-4 py-12 bg-[#FBF6F8]">
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#E8C4D4]/70 p-6 sm:p-8 space-y-5">
        <SkeletonBox className="h-7 w-48 mx-auto" />
        <SkeletonBox className="h-4 w-64 mx-auto" />
        <SkeletonBox className="h-11 w-full rounded-xl" />
        <SkeletonBox className="h-11 w-full rounded-xl" />
        <SkeletonBox className="h-12 w-full rounded-full" />
      </div>
    </div>
  )
}
