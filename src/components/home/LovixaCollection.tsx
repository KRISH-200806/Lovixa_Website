'use client'

import { ProductCard } from '@/components/products/ProductCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import type {
  StorefrontCollectionSectionData,
  StorefrontProduct,
} from '@/lib/cms/products'

const DEFAULT_TOP_PICKS: StorefrontProduct[] = [
  {
    id: 'prod_shampoo',
    slug: 'lovixa-shampoo',
    title: 'LOVIXA Rosemary & Methi Dana Shampoo – 200ml',
    badge: '200ML HERBAL SHAMPOO',
    image: '/images/lovixa-shampoo.jpg',
    rating: 0,
    reviewCount: 0,
    price: 299,
    compareAtPrice: 399,
    size: '200ml Botanical Bottle',
  },
  {
    id: 'prod_oil',
    slug: 'lovixa-hair-oil',
    title: 'LOVIXA Rosemary Hair Oil – 100ml',
    badge: '100ML HAIR OIL',
    image: '/images/lovixa-hairoil.jpg',
    rating: 0,
    reviewCount: 0,
    price: 299,
    compareAtPrice: 399,
    size: '100ml Comb Applicator Bottle',
  },
  {
    id: 'prod_duo',
    slug: 'lovixa-hair-care-duo',
    title: 'LOVIXA Hair Care Duo – Shampoo + Hair Oil',
    badge: 'COMPLETE RITUAL DUO',
    image: '/images/lovixa-duo.jpg',
    rating: 0,
    reviewCount: 0,
    price: 549,
    compareAtPrice: 699,
    size: '200ml + 100ml Full Set',
  },
]

export function LovixaCollection({
  products,
  section,
}: {
  products?: StorefrontProduct[]
  section?: StorefrontCollectionSectionData
}) {
  const displayProducts = products && products.length > 0 ? products : DEFAULT_TOP_PICKS
  const eyebrow = section?.eyebrow || 'CURATED BOTANICAL COLLECTION'
  const heading = section?.heading || 'Signature Botanical Formulations'
  const subtitle =
    section?.subtitle ||
    'Handcrafted Ayurvedic hair care rituals formulated for everyday scalp health and radiant hair'

  return (
    <section id="collection" className="py-12 sm:py-16 bg-[#FBF6F8] relative border-b border-[#E8C4D4]/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader eyebrow={eyebrow} title={heading} subtitle={subtitle} />

        {/* Reusable Product Cards Grid (Centered when items don't fill 4 columns) */}
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 mx-auto ${
            displayProducts.length === 1
              ? 'max-w-xs justify-center'
              : displayProducts.length === 2
              ? 'max-w-2xl lg:grid-cols-2 justify-center'
              : displayProducts.length === 3
              ? 'max-w-5xl lg:grid-cols-3 justify-center'
              : 'lg:grid-cols-4'
          }`}
        >
          {displayProducts.map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              title={product.title}
              slug={product.slug}
              price={product.price}
              compareAtPrice={product.compareAtPrice}
              image={product.image}
              rating={product.rating}
              reviewCount={product.reviewCount}
              badge={product.badge}
              brand={product.brand}
              shortDescription={product.shortDescription}
              size={product.size}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
