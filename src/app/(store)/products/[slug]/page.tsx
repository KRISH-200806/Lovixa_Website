import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import {
  getStorefrontCategories,
  getStorefrontProductBySlug,
  getStorefrontProducts,
  getStorefrontSEOSettings,
  type StorefrontProductDetail,
} from '@/lib/cms/products'
import { ProductDetailClient } from './ProductDetailClient'
import { ProductDetailSkeleton } from '@/components/skeletons/StoreSkeletons'
import {
  generateProductJsonLd,
  generateBreadcrumbJsonLd,
} from '@/lib/seo/schema'
import { buildProductPageMetadata } from '@/lib/seo-meta'
import { buildCanonicalUrl } from '@/lib/seo-constants'

export const revalidate = 300
export const dynamicParams = true

type Args = {
  params: Promise<{
    slug: string
  }>
}

export async function generateStaticParams() {
  const products = await getStorefrontProducts({ limit: 100 })
  return products
    .filter((p) => p.isPublished !== false && Boolean(p.slug))
    .map((p) => ({
      slug: p.slug,
    }))
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const [product, seoSettings] = await Promise.all([
    getStorefrontProductBySlug(slug),
    getStorefrontSEOSettings(),
  ])

  return buildProductPageMetadata(product, slug, seoSettings.canonicalBaseUrl)
}

async function ProductDetailContent({
  product,
  slug,
}: {
  product: StorefrontProductDetail
  slug: string
}) {
  const [categories, seoSettings, allProducts] = await Promise.all([
    getStorefrontCategories(),
    getStorefrontSEOSettings(),
    getStorefrontProducts({ limit: 6 }),
  ])

  const baseUrl = seoSettings.canonicalBaseUrl
  const productUrl = buildCanonicalUrl(`/products/${slug}`, product.seo?.canonicalUrl, baseUrl)
  const imageUrls = product.images?.map((img) => img.url) || []
  const approvedReviews = product.approvedReviews || []

  const productJsonLd = generateProductJsonLd({
    title: product.title,
    description: product.seo?.metaDescription || product.shortDescription || product.title,
    images: imageUrls,
    sku: product.variants?.[0]?.sku || product.sku || product.slug,
    price: product.price,
    currency: 'INR',
    availability: (product.stock ?? 0) > 0 ? 'InStock' : 'OutOfStock',
    brandName: product.brand || 'LOVIXA COSMETIC',
    ratingValue: approvedReviews.length > 0 ? product.rating : undefined,
    reviewCount: approvedReviews.length > 0 ? approvedReviews.length : undefined,
    reviews: approvedReviews.length > 0 ? approvedReviews : undefined,
    url: productUrl,
  })

  const primaryCategory = product.category
    ? categories.find((c) => c.slug === product.category || c.name === product.category)
    : undefined

  const breadcrumbItems = [
    { name: 'Home', item: '/' },
    { name: 'Shop All', item: '/products' },
    ...(primaryCategory
      ? [{ name: primaryCategory.name, item: `/collections/${primaryCategory.slug}` }]
      : []),
    { name: product.title, item: productUrl },
  ]

  const breadcrumbsJsonLd = generateBreadcrumbJsonLd(breadcrumbItems)

  const companionProducts =
    product.relatedProducts && product.relatedProducts.length > 0
      ? product.relatedProducts
      : allProducts.filter((p) => p.slug !== product.slug).slice(0, 2)

  return (
    <>
      {/* Schema.org Product & Breadcrumbs Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd) }}
      />

      <ProductDetailClient
        product={product}
        companionProducts={companionProducts}
        primaryCategory={primaryCategory ? { name: primaryCategory.name, slug: primaryCategory.slug } : undefined}
      />
    </>
  )
}

export default async function ProductDetailPage({ params }: Args) {
  const { slug } = await params
  const product = await getStorefrontProductBySlug(slug)

  if (!product || product.isPublished === false) {
    notFound()
  }

  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductDetailContent product={product} slug={slug} />
    </Suspense>
  )
}
