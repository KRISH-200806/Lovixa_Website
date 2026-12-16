'use client'

import React, { useState } from 'react'
import dynamic from 'next/dynamic'
import { CompatImage as Image } from '@/components/common/CompatImage'
import { useRouter } from 'next/navigation'
import { ProductGallery } from '@/components/products/ProductGallery'
import { VariantSelector, Variant } from '@/components/products/VariantSelector'

const ReviewList = dynamic(
  () => import('@/components/products/ReviewList').then((m) => m.ReviewList),
  { ssr: true },
)
import { useCartStore } from '@/lib/cart/cart-store'
import { useWishlistStore } from '@/lib/wishlist/wishlist-store'
import { useCurrency } from '@/components/providers/StoreSettingsProvider'
import {
  Star,
  ShieldCheck,
  Truck,
  RotateCcw,
  ShoppingBag,
  Zap,
  Heart,
  Sparkles,
  ChevronDown,
  CheckCircle2,
  Droplets,
  Leaf,
  Flower2,
  AlertTriangle,
} from 'lucide-react'
import type { StorefrontProductDetail } from '@/lib/cms/products'
import { LastUpdatedStamp } from '@/components/common/LastUpdatedStamp'
import { COSMETIC_PRODUCTS } from '@/lib/constants/cosmetics-catalog'
import Link from 'next/link'

const PRODUCT_TRUST_ICON_MAP = {
  truck: Truck,
  rotate: RotateCcw,
  shield: ShieldCheck,
  leaf: Leaf,
  sparkles: Sparkles,
  heart: Heart,
} as const

export function ProductDetailClient({
  product,
  companionProducts: companionProductsProp,
  primaryCategory,
}: {
  product: StorefrontProductDetail
  companionProducts?: any[]
  primaryCategory?: { name: string; slug: string }
}) {
  const [selectedVariant, setSelectedVariant] = useState<Variant | undefined>(
    product.variants && product.variants.length > 0 ? product.variants[0] : undefined
  )
  const [quantity, setQuantity] = useState(1)
  const [isAdded, setIsAdded] = useState(false)
  const [openAccordion, setOpenAccordion] = useState<string | null>('actives')

  const router = useRouter()
  const { addItem, openCart } = useCartStore()
  const { formatPrice } = useCurrency()
  const { toggleItem, isInWishlist } = useWishlistStore()
  const isWishlisted = isInWishlist(product.id)

  const hasMultipleVariants = Array.isArray(product.variants) && product.variants.length > 1
  const currentPrice = hasMultipleVariants && selectedVariant?.price != null ? selectedVariant.price : product.price
  const currentCompareAt = hasMultipleVariants && selectedVariant?.compareAtPrice != null ? selectedVariant.compareAtPrice : product.compareAtPrice
  const currentStock = hasMultipleVariants && selectedVariant?.inventory != null ? selectedVariant.inventory : (product.stock ?? 50)

  const displaySize = product.size || ''
  const displayActives =
    Array.isArray(product.actives) && product.actives.length > 0 ? product.actives : []
  const displayRitualSteps =
    Array.isArray(product.ritualSteps) && product.ritualSteps.length > 0
      ? product.ritualSteps.map((st: any) =>
          typeof st === 'string'
            ? st
            : st.instruction
            ? st.title
              ? `${st.title}: ${st.instruction}`
              : st.instruction
            : st.title || ''
        )
      : []
  const displayCaution = product.caution || ''
  const displayBenefits =
    Array.isArray(product.benefits) && product.benefits.length > 0
      ? product.benefits.map((b: any) => (typeof b === 'string' ? b : b.claim)).filter(Boolean)
      : []
  const displayIngredients = product.ingredients
  const displayBatchResults = Array.isArray(product.batchResults) ? product.batchResults : []
  const displayTrustIcons =
    product.showTrustIcons !== false && Array.isArray(product.trustIcons)
      ? product.trustIcons
      : []
  const displayComparison = Array.isArray(product.formulaComparison)
    ? product.formulaComparison
    : []
  const hasTakeawayCard = Boolean(product.takeaway || product.bestFor || product.cadence)

  const handleAddToCart = () => {
    if (currentStock <= 0) return
    addItem({
      productId: product.id,
      variantId: selectedVariant?.id,
      title: selectedVariant ? `${product.title} (${selectedVariant.title})` : product.title,
      slug: product.slug,
      price: currentPrice,
      compareAtPrice: currentCompareAt,
      image: product.images?.[0]?.url,
      quantity,
      optionsSummary: selectedVariant?.title || displaySize,
      maxStock: currentStock,
    })
    setIsAdded(true)
    setTimeout(() => setIsAdded(false), 2400)
    openCart()
  }

  const handleBuyNow = () => {
    if (currentStock <= 0) return
    addItem({
      productId: product.id,
      variantId: selectedVariant?.id,
      title: selectedVariant ? `${product.title} (${selectedVariant.title})` : product.title,
      slug: product.slug,
      price: currentPrice,
      compareAtPrice: currentCompareAt,
      image: product.images?.[0]?.url,
      quantity,
      optionsSummary: selectedVariant?.title || displaySize,
      maxStock: currentStock,
    })
    router.push('/checkout')
  }

  // Complementary real LOVIXA products
  const complementaryProducts =
    companionProductsProp && companionProductsProp.length > 0
      ? companionProductsProp
      : COSMETIC_PRODUCTS.filter((p) => p.slug !== product.slug).slice(0, 2)

  // Real verified reviews from Payload CMS (empty when none exist)
  const verifiedReviews = product.approvedReviews || []

  const discountPercent =
    currentCompareAt && currentCompareAt > currentPrice
      ? Math.round(((currentCompareAt - currentPrice) / currentCompareAt) * 100)
      : null

  const toggleAccordion = (section: string) => {
    setOpenAccordion(openAccordion === section ? null : section)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="mb-6 sm:mb-8 flex items-center gap-2 text-xs text-stone-600 font-sans flex-wrap">
        <Link href="/" className="hover:text-[#6B2D5C] transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link href="/products" className="hover:text-[#6B2D5C] transition-colors">
          Shop All
        </Link>
        {primaryCategory && (
          <>
            <span>/</span>
            <Link href={`/collections/${primaryCategory.slug}`} className="hover:text-[#6B2D5C] transition-colors">
              {primaryCategory.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[#2B1822] font-semibold truncate max-w-[200px] sm:max-w-xs">{product.title}</span>
      </nav>

      {/* Product Main Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-14 items-start">
        {/* Gallery Column (7 cols) */}
        <div className="lg:col-span-7">
          <ProductGallery title={product.title} images={product.images || []} />
        </div>

        {/* Product Details & Actions (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2.5">
              <span className="text-[10px] font-bold tracking-widest uppercase text-[#6B2D5C] bg-[#E8C4D4]/30 px-3 py-1 rounded-full border border-[#E8C4D4]/60 font-sans">
                LOVIXA COSMETIC
              </span>
              {displaySize && (
                <span className="text-xs text-stone-600 font-semibold font-sans">
                  {displaySize}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-sans font-bold text-[#2B1822] tracking-tight leading-tight">
              {product.h1Title || product.title}
            </h1>

            {/* Rating summary — shown only when verified reviews exist */}
            {verifiedReviews.length > 0 && product.rating > 0 && (
              <div className="flex items-center gap-2 mt-3 text-xs text-stone-600 font-sans">
                <div className="flex items-center text-amber-500">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-4 h-4 ${
                        s <= Math.round(product.rating)
                          ? 'fill-amber-500 text-amber-500'
                          : 'text-stone-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-bold text-[#2B1822]">{product.rating.toFixed(1)}</span>
                <span className="text-stone-600">
                  ({verifiedReviews.length} {verifiedReviews.length === 1 ? 'review' : 'reviews'})
                </span>
              </div>
            )}
          </div>

          {/* Pricing & Stock */}
          <div className="flex items-center flex-wrap gap-2.5 sm:gap-3 py-3.5 border-y border-[#E8C4D4]/60">
            <span className="text-2xl sm:text-3xl font-sans font-bold text-[#2B1822]">
              {formatPrice(currentPrice)}
            </span>
            {currentCompareAt && currentCompareAt > currentPrice && (
              <span className="text-sm sm:text-base text-stone-600 line-through">
                {formatPrice(currentCompareAt)}
              </span>
            )}
            {discountPercent && (
              <span className="text-xs font-bold text-[#6B2D5C] bg-[#E8C4D4]/30 px-2.5 py-0.5 rounded-full border border-[#E8C4D4]/60 font-sans">
                Save {discountPercent}%
              </span>
            )}
            {currentStock > 0 ? (
              <span className="w-full sm:w-auto sm:ml-auto text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full flex items-center gap-1 font-sans">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                In Stock &amp; Ready to Ship
              </span>
            ) : (
              <span className="w-full sm:w-auto sm:ml-auto text-xs font-medium text-rose-800 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-full flex items-center gap-1 font-sans">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-600" />
                Out of Stock
              </span>
            )}
          </div>

          {product.shortDescription && (
            <p className="text-sm text-[#2B1822]/75 leading-relaxed font-sans">
              {product.shortDescription}
            </p>
          )}

          {/* Product-Wise Key Takeaway & Hair Goal Suitability */}
          {hasTakeawayCard && (
            <div className="rounded-2xl bg-[#FBF6F8] border border-[#E8C4D4]/60 p-3.5 sm:p-4 space-y-1.5 text-xs font-sans text-[#2B1822]/85">
              {product.takeaway && (
                <p className="leading-relaxed">
                  <strong className="text-[#6B2D5C]">Key Takeaway:</strong> {product.takeaway}
                </p>
              )}
              {(product.bestFor || product.cadence) && (
                <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-[11px] text-[#2B1822]/70">
                  {product.bestFor && (
                    <span>
                      <strong className="text-[#2B1822]">Best For:</strong> {product.bestFor}
                    </span>
                  )}
                  {product.cadence && (
                    <span>
                      <strong className="text-[#2B1822]">Cadence:</strong> {product.cadence}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Variant Matrix if available */}
          {hasMultipleVariants && product.variants && product.variants.length > 1 && (
            <div className="pt-1">
              <VariantSelector
                variants={product.variants}
                selectedVariant={selectedVariant}
                onSelectVariant={(v) => setSelectedVariant(v)}
              />
            </div>
          )}

          {/* Quantity & CTA Buttons (Optimized for Mobile & Desktop) */}
          <div className="space-y-3 pt-2">
            {/* Mobile Actions (stacked, prominent, touch-friendly) */}
            <div className="sm:hidden space-y-2.5">
              <div className="flex items-center gap-2">
                {/* Quantity selector */}
                <div className={`flex items-center border border-[#E8C4D4]/70 rounded-full px-4 py-2.5 bg-[#FBF6F8] ${currentStock <= 0 ? 'opacity-50 pointer-events-none' : ''}`}>
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={currentStock <= 0 || quantity <= 1}
                    className="text-stone-600 hover:text-[#6B2D5C] font-bold px-2 transition-colors cursor-pointer text-sm disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <span className="px-3 text-xs font-bold text-[#2B1822]">{currentStock <= 0 ? 0 : quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(currentStock, quantity + 1))}
                    disabled={currentStock <= 0 || quantity >= currentStock}
                    className="text-stone-600 hover:text-[#6B2D5C] font-bold px-2 transition-colors cursor-pointer text-sm disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                {/* Mobile Wishlist */}
                <button
                  onClick={() =>
                    toggleItem({
                      productId: product.id,
                      title: product.title,
                      slug: product.slug,
                      price: currentPrice,
                      compareAtPrice: currentCompareAt,
                      image: product.images?.[0]?.url,
                      brand: product.brand || 'LOVIXA COSMETIC',
                    })
                  }
                  aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                  className={`flex-1 py-2.5 px-4 border rounded-full transition-colors cursor-pointer flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider font-sans ${
                    isWishlisted
                      ? 'border-[#6B2D5C] bg-[#E8C4D4]/30 text-[#6B2D5C]'
                      : 'border-[#E8C4D4]/70 text-[#2B1822] hover:text-[#6B2D5C] hover:bg-[#FBF6F8]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#6B2D5C]' : ''}`} />
                  <span>{isWishlisted ? 'Saved' : 'Wishlist'}</span>
                </button>
              </div>

              {/* Add to Bag Button Mobile */}
              <button
                onClick={handleAddToCart}
                disabled={currentStock <= 0}
                className={`w-full py-4 px-6 font-bold text-xs sm:text-sm uppercase tracking-wider rounded-full transition-all shadow-md flex items-center justify-center gap-2 font-sans ${
                  currentStock <= 0
                    ? 'bg-stone-300 text-stone-500 cursor-not-allowed shadow-none'
                    : isAdded
                    ? 'bg-emerald-700 text-white cursor-pointer'
                    : 'bg-[#6B2D5C] hover:bg-[#562349] text-white cursor-pointer active:scale-98'
                }`}
              >
                {currentStock <= 0 ? (
                  <span>Out of Stock</span>
                ) : isAdded ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-white" />
                    <span>Added to Bag ✓</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 text-white" />
                    <span>Add to Bag</span>
                  </>
                )}
              </button>

              {/* Buy Now Mobile */}
              <button
                onClick={handleBuyNow}
                disabled={currentStock <= 0}
                className={`w-full py-4 px-6 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 font-sans ${
                  currentStock <= 0
                    ? 'bg-stone-200 text-stone-400 cursor-not-allowed shadow-none'
                    : 'bg-[#2B1822] hover:bg-[#1f1118] text-white cursor-pointer active:scale-98'
                }`}
              >
                <Zap className={`w-4 h-4 ${currentStock <= 0 ? 'text-stone-400' : 'text-[#E8C4D4]'}`} />
                <span>{currentStock <= 0 ? 'Currently Unavailable' : 'Buy Now • Instant Checkout'}</span>
              </button>
            </div>

            {/* Desktop Actions (clean horizontal layout) */}
            <div className="hidden sm:block space-y-3">
              <div className="flex items-center gap-3">
                {/* Quantity */}
                <div className={`flex items-center border border-[#E8C4D4]/70 rounded-full px-4 py-3 bg-[#FBF6F8] shrink-0 ${currentStock <= 0 ? 'opacity-50 pointer-events-none' : ''}`}>
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={currentStock <= 0 || quantity <= 1}
                    className="text-stone-600 hover:text-[#6B2D5C] font-bold px-1.5 transition-colors cursor-pointer text-sm disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <span className="px-3 text-xs font-bold text-[#2B1822]">{currentStock <= 0 ? 0 : quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(currentStock, quantity + 1))}
                    disabled={currentStock <= 0 || quantity >= currentStock}
                    className="text-stone-600 hover:text-[#6B2D5C] font-bold px-1.5 transition-colors cursor-pointer text-sm disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                {/* Add to Cart Desktop */}
                <button
                  onClick={handleAddToCart}
                  disabled={currentStock <= 0}
                  className={`flex-1 py-3.5 px-6 font-bold text-xs sm:text-sm uppercase tracking-wider rounded-full transition-all shadow-md flex items-center justify-center gap-2 font-sans ${
                    currentStock <= 0
                      ? 'bg-stone-300 text-stone-500 cursor-not-allowed shadow-none'
                      : isAdded
                      ? 'bg-emerald-700 text-white cursor-pointer'
                      : 'bg-[#6B2D5C] hover:bg-[#562349] text-white hover:shadow-lg cursor-pointer'
                  }`}
                >
                  {currentStock <= 0 ? (
                    <span>Out of Stock</span>
                  ) : isAdded ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-white" />
                      <span>Added to Bag ✓</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4 text-white" />
                      <span>Add to Bag</span>
                    </>
                  )}
                </button>

                {/* Desktop Wishlist Button */}
                <button
                  onClick={() =>
                    toggleItem({
                      productId: product.id,
                      title: product.title,
                      slug: product.slug,
                      price: currentPrice,
                      compareAtPrice: currentCompareAt,
                      image: product.images?.[0]?.url,
                      brand: product.brand || 'LOVIXA COSMETIC',
                    })
                  }
                  aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                  className={`p-3.5 border rounded-full transition-colors cursor-pointer flex items-center justify-center shrink-0 ${
                    isWishlisted
                      ? 'border-[#6B2D5C] bg-[#E8C4D4]/30 text-[#6B2D5C]'
                      : 'border-[#E8C4D4]/70 text-stone-500 hover:text-[#6B2D5C] hover:bg-[#FBF6F8]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#6B2D5C]' : ''}`} />
                </button>
              </div>

              {/* Buy Now Desktop */}
              <button
                onClick={handleBuyNow}
                disabled={currentStock <= 0}
                className={`w-full py-3.5 px-6 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 font-sans ${
                  currentStock <= 0
                    ? 'bg-stone-200 text-stone-400 cursor-not-allowed shadow-none'
                    : 'bg-[#2B1822] hover:bg-[#1f1118] text-white cursor-pointer hover:shadow-lg'
                }`}
              >
                <Zap className={`w-4 h-4 ${currentStock <= 0 ? 'text-stone-400' : 'text-[#E8C4D4]'}`} />
                <span>{currentStock <= 0 ? 'Currently Unavailable' : 'Buy Now • Instant Checkout'}</span>
              </button>
            </div>
          </div>

          {/* Shipping & Trust Icons */}
          {displayTrustIcons.length > 0 && (
            <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-4 border-t border-[#E8C4D4]/60 text-center text-xs text-[#2B1822]/80 font-sans">
              {displayTrustIcons.map((item, idx) => {
                const Icon = PRODUCT_TRUST_ICON_MAP[item.iconType || 'shield'] || ShieldCheck
                return (
                  <div
                    key={`${item.label}-${idx}`}
                    className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-[#FBF6F8] border border-[#E8C4D4]/60"
                  >
                    <Icon className="w-4 h-4 text-[#6B2D5C]" />
                    <span className="font-semibold text-[11px]">{item.label}</span>
                  </div>
                )
              })}
            </div>
          )}

          {/* Interactive Information Accordions */}
          <div className="space-y-2.5 pt-2">
            {/* Actives & Ingredients Tab */}
            {displayActives && displayActives.length > 0 && (
              <div className="border border-[#E8C4D4]/70 rounded-2xl overflow-hidden bg-white shadow-xs">
                <button
                  type="button"
                  aria-expanded={openAccordion === 'actives'}
                  onClick={() => toggleAccordion('actives')}
                  className="w-full px-4 sm:px-5 py-3.5 text-left font-bold text-xs sm:text-sm text-[#2B1822] flex items-center justify-between hover:bg-[#FBF6F8] transition-colors cursor-pointer font-sans"
                >
                  <span className="flex items-center gap-2.5">
                    <Droplets className="w-4 h-4 text-[#6B2D5C] shrink-0" />
                    Key Botanical Ingredients &amp; Formulation Highlights
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#6B2D5C] transition-transform duration-200 shrink-0 ${
                      openAccordion === 'actives' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'actives' && (
                  <div className="px-4 sm:px-5 pb-4 pt-2 text-xs text-[#2B1822]/75 space-y-2.5 border-t border-[#E8C4D4]/40 bg-[#FBF6F8]/60 font-sans">
                    {displayActives.map((act: any, idx: number) => (
                      <p key={act.name || idx} className="leading-relaxed">
                        <strong className="text-[#2B1822] font-bold">{act.name}:</strong> {act.desc}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Benefits Tab */}
            {(displayBenefits.length > 0 || displayBatchResults.length > 0) && (
              <div className="border border-[#E8C4D4]/70 rounded-2xl overflow-hidden bg-white shadow-xs">
                <button
                  type="button"
                  aria-expanded={openAccordion === 'benefits'}
                  onClick={() => toggleAccordion('benefits')}
                  className="w-full px-4 sm:px-5 py-3.5 text-left font-bold text-xs sm:text-sm text-[#2B1822] flex items-center justify-between hover:bg-[#FBF6F8] transition-colors cursor-pointer font-sans"
                >
                  <span className="flex items-center gap-2.5">
                    <Sparkles className="w-4 h-4 text-[#6B2D5C] shrink-0" />
                    Key Highlights &amp; Routine Notes
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#6B2D5C] transition-transform duration-200 shrink-0 ${
                      openAccordion === 'benefits' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'benefits' && (
                  <div className="px-4 sm:px-5 pb-4 pt-2 text-xs text-[#2B1822]/75 space-y-3 border-t border-[#E8C4D4]/40 bg-[#FBF6F8]/60 font-sans">
                    {displayBenefits.length > 0 && (
                      <ul className="space-y-2">
                        {displayBenefits.map((benefit: string, idx: number) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-[#6B2D5C] font-bold">✓</span>
                            <span className="leading-relaxed">{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {displayBatchResults.length > 0 && (
                      <div className={displayBenefits.length > 0 ? 'pt-2.5 border-t border-[#E8C4D4]/50 space-y-2' : 'space-y-2'}>
                        {(product.batchResultsHeading || product.batchResultsSource) && (
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            {product.batchResultsHeading && (
                              <span className="font-bold text-[#2B1822]">
                                {product.batchResultsHeading}
                              </span>
                            )}
                            {product.batchResultsSource && (
                              <span className="text-[10px] text-[#2B1822]/75">
                                {product.batchResultsSource}
                              </span>
                            )}
                          </div>
                        )}
                        <ul className="space-y-1.5">
                          {displayBatchResults.map((item, idx) => (
                            <li key={`${item.label}-${idx}`} className="leading-relaxed">
                              <strong className="text-[#2B1822]">
                                {item.label}
                                {item.value ? ` (${item.value})` : ''}:
                              </strong>{' '}
                              {item.note}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* How to Use Tab */}
            {displayRitualSteps && displayRitualSteps.length > 0 && (
              <div className="border border-[#E8C4D4]/70 rounded-2xl overflow-hidden bg-white shadow-xs">
                <button
                  type="button"
                  aria-expanded={openAccordion === 'ritual'}
                  onClick={() => toggleAccordion('ritual')}
                  className="w-full px-4 sm:px-5 py-3.5 text-left font-bold text-xs sm:text-sm text-[#2B1822] flex items-center justify-between hover:bg-[#FBF6F8] transition-colors cursor-pointer font-sans"
                >
                  <span className="flex items-center gap-2.5">
                    <Flower2 className="w-4 h-4 text-[#6B2D5C] shrink-0" />
                    How to Use &amp; Self-Care Ritual
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#6B2D5C] transition-transform duration-200 shrink-0 ${
                      openAccordion === 'ritual' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'ritual' && (
                  <div className="px-4 sm:px-5 pb-4 pt-2 text-xs text-[#2B1822]/75 space-y-2 border-t border-[#E8C4D4]/40 bg-[#FBF6F8]/60 font-sans">
                    {displayRitualSteps.map((step: string, idx: number) => (
                      <p key={idx} className="leading-relaxed">
                        <strong className="text-[#2B1822] font-bold">Step {idx + 1}:</strong> {step}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Complete Ingredients Tab */}
            {displayIngredients && (
              <div className="border border-[#E8C4D4]/70 rounded-2xl overflow-hidden bg-white shadow-xs">
                <button
                  type="button"
                  aria-expanded={openAccordion === 'ingredients'}
                  onClick={() => toggleAccordion('ingredients')}
                  className="w-full px-4 sm:px-5 py-3.5 text-left font-bold text-xs sm:text-sm text-[#2B1822] flex items-center justify-between hover:bg-[#FBF6F8] transition-colors cursor-pointer font-sans"
                >
                  <span className="flex items-center gap-2.5">
                    <Leaf className="w-4 h-4 text-[#6B2D5C] shrink-0" />
                    Complete Ingredients Declaration (INCI)
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#6B2D5C] transition-transform duration-200 shrink-0 ${
                      openAccordion === 'ingredients' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'ingredients' && (
                  <div className="px-4 sm:px-5 pb-4 pt-2 text-xs text-[#2B1822]/75 border-t border-[#E8C4D4]/40 bg-[#FBF6F8]/60 font-sans leading-relaxed">
                    <p>{displayIngredients}</p>
                  </div>
                )}
              </div>
            )}

            {/* Caution & Safety Tab */}
            {displayCaution && (
              <div className="border border-[#E8C4D4]/70 rounded-2xl overflow-hidden bg-white shadow-xs">
                <button
                  type="button"
                  aria-expanded={openAccordion === 'safety'}
                  onClick={() => toggleAccordion('safety')}
                  className="w-full px-4 sm:px-5 py-3.5 text-left font-bold text-xs sm:text-sm text-[#2B1822] flex items-center justify-between hover:bg-[#FBF6F8] transition-colors cursor-pointer font-sans"
                >
                  <span className="flex items-center gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-[#6B2D5C] shrink-0" />
                    Safety &amp; Caution Guidance
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#6B2D5C] transition-transform duration-200 shrink-0 ${
                      openAccordion === 'safety' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'safety' && (
                  <div className="px-4 sm:px-5 pb-4 pt-2 text-xs text-[#2B1822]/75 border-t border-[#E8C4D4]/40 bg-[#FBF6F8]/60 font-sans leading-relaxed">
                    <p>{displayCaution}</p>
                  </div>
                )}
              </div>
            )}

            {/* Formula Comparison Guide Tab */}
            {displayComparison.length > 0 && (
              <div className="border border-[#E8C4D4]/70 rounded-2xl overflow-hidden bg-white shadow-xs">
                <button
                  type="button"
                  aria-expanded={openAccordion === 'compare'}
                  onClick={() => toggleAccordion('compare')}
                  className="w-full px-4 sm:px-5 py-3.5 text-left font-bold text-xs sm:text-sm text-[#2B1822] flex items-center justify-between hover:bg-[#FBF6F8] transition-colors cursor-pointer font-sans"
                >
                  <span className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#6B2D5C] shrink-0" />
                    Which LOVIXA Formula Fits Your Hair Goal?
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#6B2D5C] transition-transform duration-200 shrink-0 ${
                      openAccordion === 'compare' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'compare' && (
                  <div className="px-4 sm:px-5 pb-4 pt-2.5 text-xs text-[#2B1822]/80 border-t border-[#E8C4D4]/40 bg-[#FBF6F8]/60 font-sans overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[360px]">
                      <thead>
                        <tr className="border-b border-[#E8C4D4]/60 text-[#2B1822]">
                          <th scope="col" className="py-1.5 pr-2 font-bold">Formula</th>
                          <th scope="col" className="py-1.5 pr-2 font-bold">Best For</th>
                          <th scope="col" className="py-1.5 font-bold">Cadence</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8C4D4]/40">
                        {displayComparison.map((row, idx) => {
                          const isCurrent =
                            Boolean(row.isHighlighted) ||
                            Boolean(row.slug && row.slug === product.slug)
                          return (
                            <tr
                              key={`${row.formulaName}-${idx}`}
                              className={isCurrent ? 'font-semibold text-[#6B2D5C]' : ''}
                            >
                              <td className="py-1.5 pr-2">
                                {row.slug ? (
                                  <Link href={`/products/${row.slug}`} className="hover:underline">
                                    {row.formulaName}
                                  </Link>
                                ) : (
                                  <span>{row.formulaName}</span>
                                )}
                              </td>
                              <td className="py-1.5 pr-2">{row.bestFor}</td>
                              <td className="py-1.5">{row.cadence}</td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Synergistic Care: Real Companion Products */}
      {complementaryProducts.length > 0 && (
        <div className="mt-16 sm:mt-20 pt-12 border-t border-[#E8C4D4]/60">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-xs font-bold tracking-widest uppercase text-[#6B2D5C] font-sans">
                COMPLETE YOUR ROUTINE
              </span>
              <h2 className="text-2xl sm:text-3xl font-sans font-bold text-[#2B1822] tracking-tight mt-1">
                Pair with Complementary Care
              </h2>
            </div>
            <p className="text-xs text-[#2B1822]/75 max-w-sm font-sans">
              Designed to work harmoniously together for soft, nourished hair.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
            {complementaryProducts.map((comp) => (
              <div
                key={comp.id}
                className="group p-5 bg-[#FBF6F8] border border-[#E8C4D4]/60 rounded-2xl flex items-center gap-4 sm:gap-5 hover:border-[#6B2D5C]/40 transition-all hover:shadow-md"
              >
                <Link
                  href={`/products/${comp.slug}`}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-white shrink-0 border border-[#E8C4D4]/50 relative block"
                >
                  <Image
                    src={comp.image || '/images/lovixa-duo.jpg'}
                    alt={comp.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    sizes="96px"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B2D5C] font-sans">
                    Routine Pair
                  </span>
                  <Link href={`/products/${comp.slug}`}>
                    <h3 className="font-sans font-bold text-sm sm:text-base text-[#2B1822] truncate hover:text-[#6B2D5C] transition-colors mt-0.5">
                      {comp.title}
                    </h3>
                  </Link>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="font-sans font-bold text-sm text-[#2B1822]">
                      {formatPrice(comp.price)}
                    </span>
                    {comp.compareAtPrice && (
                      <span className="text-xs text-stone-600 line-through">
                        {formatPrice(comp.compareAtPrice)}
                      </span>
                    )}
                  </div>
                </div>
                <Link
                  href={`/products/${comp.slug}`}
                  className="px-4 py-2 rounded-full bg-white hover:bg-[#6B2D5C] text-[#2B1822] hover:text-white border border-[#E8C4D4]/60 text-xs font-bold uppercase tracking-wider transition-colors shrink-0 font-sans shadow-2xs"
                >
                  View
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Customer Reviews Section */}
      <div className="mt-16 sm:mt-20 pt-12 border-t border-stone-200/90">
        <ReviewList
          productId={product.id}
          productSlug={product.slug}
          initialReviews={verifiedReviews}
          averageRating={verifiedReviews.length > 0 ? product.rating : undefined}
          totalReviews={verifiedReviews.length}
        />
        {product.updatedAt && <LastUpdatedStamp date={product.updatedAt} className="mt-6" />}
      </div>
    </div>
  )
}
