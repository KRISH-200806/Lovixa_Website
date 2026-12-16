import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  getStorefrontCategoryBySlug,
  getStorefrontProducts,
  getStorefrontCategories,
  getStorefrontSEOSettings,
} from '@/lib/cms/products'
import { PageHeaderBanner } from '@/components/common/PageHeaderBanner'
import { LastUpdatedStamp } from '@/components/common/LastUpdatedStamp'
import { JsonLd } from '@/lib/seo/jsonld'
import { ProductsCatalog } from '@/app/(store)/products/ProductsCatalog'
import { ProductsCatalogSkeleton } from '@/components/skeletons/StoreSkeletons'
import {
  generateBreadcrumbJsonLd,
  generateCollectionPageJsonLd,
} from '@/lib/seo/schema'
import { buildPageMetadata } from '@/lib/seo-meta'

export const revalidate = 300
export const dynamicParams = true

export async function generateStaticParams() {
  const categories = await getStorefrontCategories()
  return categories.map((cat) => ({
    slug: cat.slug,
  }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const [category, seoSettings] = await Promise.all([
    getStorefrontCategoryBySlug(slug),
    getStorefrontSEOSettings(),
  ])

  if (!category) {
    return {
      title: 'Collection Not Found',
      description: 'The requested category could not be found.',
      robots: { index: false, follow: false },
    }
  }

  const title = category.seo?.metaTitle?.trim() || `${category.name} Collection | LOVIXA COSMETIC`
  const description =
    category.seo?.metaDescription?.trim() ||
    category.description?.trim() ||
    `Explore LOVIXA ${category.name} herbal hair care essentials. Shop online with Pan-India delivery from LOVIXA COSMETIC.`

  return buildPageMetadata({
    title,
    description,
    path: `/collections/${slug}`,
    customCanonical: category.seo?.canonicalUrl,
    baseUrlOverride: seoSettings.canonicalBaseUrl,
    image: category.seo?.ogImage || category.image,
    imageAlt: `LOVIXA ${category.name}`,
    noIndex: Boolean(category.seo?.noIndex),
  })
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const [category, allCategories, products] = await Promise.all([
    getStorefrontCategoryBySlug(slug),
    getStorefrontCategories(),
    getStorefrontProducts({ category: slug, limit: 100 }),
  ])

  if (!category) {
    notFound()
  }

  const breadcrumbs = [
    { label: 'Collections', href: '/products' },
    { label: category.name },
  ]

  const collectionUrl = `/collections/${slug}`
  const collectionJsonLd = generateCollectionPageJsonLd({
    name: `${category.name} — LOVIXA COSMETIC`,
    description:
      category.description ||
      `Explore LOVIXA ${category.name} herbal hair care essentials.`,
    url: collectionUrl,
    ...(category.updatedAt ? { dateModified: category.updatedAt } : {}),
    items: products.map((p) => ({
      name: p.title,
      url: `/products/${p.slug}`,
    })),
  })

  const breadcrumbsJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', item: '/' },
    { name: 'Collections', item: '/products' },
    { name: category.name, item: collectionUrl },
  ])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 bg-white min-h-[70vh]">
      <JsonLd data={[collectionJsonLd, breadcrumbsJsonLd]} />

      {/* Dynamic Category Hero Banner */}
      <PageHeaderBanner
        breadcrumbs={breadcrumbs}
        badge={category.badge || 'LOVIXA BOTANICAL'}
        title={category.h1Title || category.name}
        highlightTitle={category.highlightTitle || 'Thoughtfully Formulated Rituals'}
        subtitle={category.description || 'Botanical-rich hair care formulations crafted for everyday scalp and strand routines.'}
        imageSrc={category.image || '/images/lovixa-hero-banner-products.jpg'}
        imageAlt={`LOVIXA ${category.name}`}
        priority
      />

      {/* Crawlable Sibling Category Links */}
      {allCategories.length > 0 && (
        <nav aria-label="Browse Categories" className="flex flex-wrap items-center justify-center gap-2 mb-6">
          <Link
            href="/products"
            className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#FBF6F8] text-[#2B1822] hover:bg-[#E8C4D4]/40 hover:text-[#6B2D5C] border border-[#E8C4D4]/70 transition-colors"
          >
            All Hair Care
          </Link>
          {allCategories.map((cat) => {
            const isActive = cat.slug === slug
            return (
              <Link
                key={cat.slug}
                href={`/collections/${cat.slug}`}
                aria-current={isActive ? 'page' : undefined}
                className={`px-4 py-1.5 rounded-full text-xs transition-colors border ${
                  isActive
                    ? 'font-bold bg-[#6B2D5C] text-white border-[#6B2D5C]'
                    : 'font-semibold bg-[#FBF6F8] text-[#2B1822] hover:bg-[#E8C4D4]/40 hover:text-[#6B2D5C] border-[#E8C4D4]/70'
                }`}
              >
                {cat.name}
              </Link>
            )
          })}
        </nav>
      )}

      {/* Dynamic Products Catalog */}
      <Suspense fallback={<ProductsCatalogSkeleton showBanner={false} />}>
        <ProductsCatalog initialProducts={products} categories={allCategories} />
      </Suspense>

      {category.updatedAt && <LastUpdatedStamp date={category.updatedAt} className="mt-6" />}
    </div>
  )
}
