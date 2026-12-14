'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Star, Heart, Check } from 'lucide-react'
import { useCartStore } from '@/lib/cart/cart-store'
import { useWishlistStore } from '@/lib/wishlist/wishlist-store'
import { useCurrency } from '@/components/providers/StoreSettingsProvider'
import { useState } from 'react'

export interface ProductCardProps {
  id: string
  title: string
  slug: string
  price: number
  compareAtPrice?: number
  image?: string
  brand?: string
  rating?: number
  reviewCount?: number
  badge?: string
  shortDescription?: string
  size?: string
  stock?: number | null
  inStock?: boolean
}

const SIZES: Record<string, string> = {
  'lovixa-shampoo': '200ml',
  'lovixa-hair-oil': '100ml',
  'lovixa-hair-care-duo': '200ml + 100ml',
}

export function ProductCard(props: ProductCardProps) {
  const {
    id,
    title,
    slug,
    price,
    compareAtPrice,
    image,
    rating = 0,
    reviewCount = 0,
    badge,
    size,
    stock,
    inStock,
  } = props

  const { addItem, openCart } = useCartStore()
  const { formatPrice } = useCurrency()
  const { toggleItem, isInWishlist } = useWishlistStore()
  const isWishlisted = isInWishlist(id)
  const [justAdded, setJustAdded] = useState(false)

  const isOutOfStock = stock !== undefined && stock !== null ? stock <= 0 : inStock === false
  const sizeLabel = size || SIZES[slug]

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (isOutOfStock) return
    addItem({
      productId: id,
      title,
      slug,
      price,
      compareAtPrice,
      image,
      quantity: 1,
      maxStock: stock != null ? stock : 50,
      optionsSummary: sizeLabel,
    })
    setJustAdded(true)
    setTimeout(() => setJustAdded(false), 1600)
    openCart()
  }

  return (
    <div className="group bg-white flex flex-col justify-between rounded-2xl border border-[#E8C4D4]/60 p-2 sm:p-2.5 hover:shadow-md hover:border-[#6B2D5C]/40 transition-all duration-300 overflow-hidden">
      {/* Thumbnail Container */}
      <div className="relative aspect-square w-full bg-[#FBF6F8] rounded-xl overflow-hidden mb-3">
        <Link href={`/products/${slug}`} className="block w-full h-full relative">
          {image ? (
            <Image
              src={image}
              alt={title}
              fill
              className="object-contain p-1.5 group-hover:scale-103 transition-transform duration-500 ease-out"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-stone-300 font-sans font-bold text-2xl">
              {title.slice(0, 2).toUpperCase()}
            </div>
          )}
        </Link>

        {/* Top-Left Rich Plum Promo Tag Badge */}
        {badge && (
          <div className="absolute top-2 left-2 z-10 pointer-events-none">
            <span className="bg-[#6B2D5C] text-white text-[9px] sm:text-[10px] font-black px-2.5 py-0.5 tracking-wider uppercase shadow-xs rounded-full">
              {badge}
            </span>
          </div>
        )}

        {/* Wishlist Heart on Top Right */}
        <button
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            toggleItem({
              productId: id,
              title,
              slug,
              price,
              compareAtPrice,
              image,
            })
          }}
          className={`absolute top-2.5 right-2.5 p-1.5 rounded-full bg-white/90 backdrop-blur-xs transition-all cursor-pointer shadow-xs z-10 ${
            isWishlisted ? 'text-[#6B2D5C]' : 'text-stone-400 hover:text-[#6B2D5C]'
          }`}
          aria-label={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
        >
          <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-[#6B2D5C]' : ''}`} />
        </button>
      </div>

      {/* Product Info */}
      <div className="px-2 pt-1 pb-3 flex-1 flex flex-col justify-between gap-3.5">
        <div className="space-y-2">
          <Link
            href={`/products/${slug}`}
            className="text-xs sm:text-sm font-semibold text-[#2B1822] hover:text-[#6B2D5C] transition-colors line-clamp-2 leading-snug block"
          >
            {title}
          </Link>

          {/* Verified Rating (only shown when genuine reviews exist) or Net Quantity */}
          {reviewCount > 0 && rating > 0 ? (
            <div className="flex items-center gap-1.5 pt-0.5">
              <div className="flex text-[#E59834]">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-3.5 h-3.5 ${
                      s <= Math.round(rating) ? 'fill-[#E59834] stroke-[#E59834]' : 'text-stone-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] text-stone-500 font-medium">
                {rating.toFixed(1)} ({reviewCount})
              </span>
            </div>
          ) : sizeLabel ? (
            <p className="text-[11px] text-stone-500 font-medium pt-0.5">
              {sizeLabel}
            </p>
          ) : null}
        </div>

        {/* Price Row: strikethrough then bold offer price */}
        <div className="flex items-baseline gap-2.5 pt-1">
          {compareAtPrice && compareAtPrice > price && (
            <span className="text-xs sm:text-sm text-stone-400 line-through">
              {formatPrice(compareAtPrice)}
            </span>
          )}
          <span className="text-sm sm:text-base font-bold text-[#2B1822]">
            {formatPrice(price)}
          </span>
        </div>
      </div>

      {/* Full-width Rich Plum ADD TO CART Pill Button */}
      <div className="px-1 pb-1 pt-0.5">
        <button
          onClick={handleQuickAdd}
          disabled={isOutOfStock}
          className={`w-full py-2.5 sm:py-3 px-4 rounded-full font-sans text-xs font-bold tracking-wider uppercase transition-all duration-200 flex items-center justify-center gap-1.5 shadow-xs ${
            isOutOfStock
              ? 'bg-stone-300 text-stone-500 cursor-not-allowed shadow-none'
              : justAdded
              ? 'bg-emerald-700 text-white cursor-pointer'
              : 'bg-[#6B2D5C] hover:bg-[#562349] text-white active:scale-98 shadow-sm cursor-pointer'
          }`}
        >
          {isOutOfStock ? (
            <span>OUT OF STOCK</span>
          ) : justAdded ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>ADDED TO CART</span>
            </>
          ) : (
            <span>ADD TO CART</span>
          )}
        </button>
      </div>
    </div>
  )
}
