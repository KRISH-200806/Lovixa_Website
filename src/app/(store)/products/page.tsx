import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import {
  getStorefrontCategories,
  getStorefrontProducts,
  getStorefrontSEOSettings,
} from '@/lib/cms/products'
import { COSMETIC_PRODUCTS } from '@/lib/constants/cosmetics-catalog'
import { ProductsCatalog } from './ProductsCatalog'
import { ProductsCatalogSkeleton } from '@/components/skeletons/StoreSkeletons'
import { PageHeaderBanner } from '@/components/common/PageHeaderBanner'
import { buildPageMetadata } from '@/lib/seo-meta'
import {
  generateBreadcrumbJsonLd,
  generateCollectionPageJsonLd,
} from '@/lib/seo/schema'

export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getStorefrontSEOSettings()
  return buildPageMetadata({
    title: 'Herbal Hair Care Collection | LOVIXA COSMETIC',
    description:
      'Shop LOVIXA Rosemary & Methi Dana Shampoo (200ml), Rosemary Hair Oil (100ml), and Hair Care Duo online in India. Gentle herbal formulations for everyday hair care.',
    path: '/products',
    baseUrlOverride: seo.canonicalBaseUrl,
    keywords: [
      'LOVIXA hair care collection',
      'herbal shampoo India',
      'rosemary methi dana shampoo',
      'rosemary hair oil',
      'hair care duo',
    ],
    image: '/images/lovixa-hero-banner-model.jpg',
    imageAlt: 'LOVIXA COSMETIC Herbal Hair Care Collection',
  })
}

export default async function ProductsPage() {
  const [cmsProducts, categories, seo] = await Promise.all([
    getStorefrontProducts({ limit: 100 }),
    getStorefrontCategories(),
    getStorefrontSEOSettings(),
  ])

  const products = cmsProducts.length > 0 ? cmsProducts : COSMETIC_PRODUCTS
  const baseUrl = seo.canonicalBaseUrl

  const collectionJsonLd = generateCollectionPageJsonLd({
    name: 'Herbal Hair Care Collection — LOVIXA COSMETIC',
    description:
      'Explore LOVIXA herbal hair care essentials including Rosemary & Methi Dana Shampoo, Rosemary Hair Oil, and Hair Care Duo.',
    url: `${baseUrl.replace(/\/+$/, '')}/products`,
    items: products.map((p) => ({
      name: p.title,
      url: `/products/${p.slug}`,
    })),
  })

  const breadcrumbsJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', item: '/' },
    { name: 'Shop All', item: '/products' },
  ])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd) }}
      />

      <PageHeaderBanner
        breadcrumbs={[
          { label: 'Collections', href: '/products' },
          { label: 'Hair Care' },
        ]}
        badge="BOTANICAL HAIR CARE"
        title="Mindfully Formulated Hair Care,"
        highlightTitle="Pure Ayurvedic Science for Radiant, Resilient Strands"
        subtitle="Thoughtfully crafted with time-tested botanical oils and clarifying plant extracts for soft, resilient, naturally buoyant hair."
        imageSrc="/images/lovixa-hero-banner-model.jpg"
        imageAlt="LOVIXA Herbal Shampoo and Hair Oil Collection"
        priority
      />

      {/* Crawlable Category Collection Links */}
      {categories.length > 0 && (
        <nav aria-label="Product Categories" className="flex flex-wrap items-center justify-center gap-2 mb-6">
          <Link
            href="/products"
            className="px-4 py-1.5 rounded-full text-xs font-bold bg-[#6B2D5C] text-white border border-[#6B2D5C] transition-colors"
          >
            All Hair Care
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/collections/${cat.slug}`}
              className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#FBF6F8] text-[#2B1822] hover:bg-[#E8C4D4]/40 hover:text-[#6B2D5C] border border-[#E8C4D4]/70 transition-colors"
            >
              {cat.name}
            </Link>
          ))}
        </nav>
      )}

      <Suspense fallback={<ProductsCatalogSkeleton showBanner={false} />}>
        <ProductsCatalog initialProducts={products} categories={categories} />
      </Suspense>
    </div>
  )
}
