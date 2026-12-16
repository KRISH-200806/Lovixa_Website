import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import {
  getStorefrontCategories,
  getStorefrontProducts,
  getStorefrontSEOSettings,
} from '@/lib/cms/products'
import { getPageBySlug } from '@/lib/cms/pages'
import { PRODUCTS_ARCHIVE_DEFAULTS, resolveArchivePageData } from '@/lib/cms/archive-cms'
import { COSMETIC_PRODUCTS } from '@/lib/constants/cosmetics-catalog'
import { ProductsCatalog } from './ProductsCatalog'
import { ProductsCatalogSkeleton } from '@/components/skeletons/StoreSkeletons'
import { PageHeaderBanner } from '@/components/common/PageHeaderBanner'
import { LastUpdatedStamp } from '@/components/common/LastUpdatedStamp'
import { JsonLd } from '@/lib/seo/jsonld'
import { buildPageMetadata } from '@/lib/seo-meta'
import {
  generateBreadcrumbJsonLd,
  generateCollectionPageJsonLd,
} from '@/lib/seo/schema'

export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  const [productsPage, seo] = await Promise.all([
    getPageBySlug('products', { draft: false }),
    getStorefrontSEOSettings(),
  ])
  const resolved = resolveArchivePageData(productsPage, PRODUCTS_ARCHIVE_DEFAULTS)

  return buildPageMetadata({
    title: resolved.seo.title,
    description: resolved.seo.description,
    path: '/products',
    customCanonical: resolved.seo.canonicalUrl,
    baseUrlOverride: seo.canonicalBaseUrl,
    keywords: resolved.seo.keywords,
    image: resolved.seo.image,
    imageAlt: resolved.seo.imageAlt,
    noIndex: resolved.seo.noIndex,
  })
}

export default async function ProductsPage() {
  const [productsPage, cmsProducts, categories, seo] = await Promise.all([
    getPageBySlug('products', { draft: false }),
    getStorefrontProducts({ limit: 100 }),
    getStorefrontCategories(),
    getStorefrontSEOSettings(),
  ])

  const resolved = resolveArchivePageData(productsPage, PRODUCTS_ARCHIVE_DEFAULTS)
  const products = cmsProducts.length > 0 ? cmsProducts : COSMETIC_PRODUCTS
  const baseUrl = seo.canonicalBaseUrl

  const collectionJsonLd = generateCollectionPageJsonLd({
    name: 'Herbal Hair Care Collection — LOVIXA COSMETIC',
    description:
      'Explore LOVIXA herbal hair care essentials including Rosemary & Methi Dana Shampoo, Rosemary Hair Oil, and Hair Care Duo.',
    url: `${baseUrl.replace(/\/+$/, '')}/products`,
    ...(productsPage?.updatedAt ? { dateModified: productsPage.updatedAt } : {}),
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
      <JsonLd data={[collectionJsonLd, breadcrumbsJsonLd]} />

      <PageHeaderBanner
        breadcrumbs={resolved.banner.breadcrumbs}
        badge={resolved.banner.badge}
        title={resolved.banner.title}
        highlightTitle={resolved.banner.highlightTitle}
        subtitle={resolved.banner.subtitle}
        imageSrc={resolved.banner.imageSrc}
        imageAlt={resolved.banner.imageAlt}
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

      {productsPage?.updatedAt && <LastUpdatedStamp date={productsPage.updatedAt} className="mt-6" />}
    </div>
  )
}
