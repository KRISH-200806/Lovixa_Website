import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CmsPageShell } from '@/components/blocks/CmsPageShell'
import { buildPolicyLayoutFromLegacy } from '@/lib/cms/pages-migration'
import { getPublicPageResolution } from '@/lib/cms/pages'
import { isVerifiedAdminDraftPreview } from '@/lib/cms/preview'
import { getStorefrontSEOSettings } from '@/lib/cms/products'
import { buildPageMetadata } from '@/lib/seo-meta'
import { generateBreadcrumbJsonLd, generateWebPageJsonLd } from '@/lib/seo/schema'

export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  const [{ page, isExplicitlyUnpublished }, seoSettings] = await Promise.all([
    getPublicPageResolution('shipping-policy', { draft: false }),
    getStorefrontSEOSettings(),
  ])
  if (isExplicitlyUnpublished) {
    return {
      title: 'Page Not Found',
      robots: { index: false, follow: false },
    }
  }
  const headerImg =
    (typeof page?.seo?.ogImage === 'object' && page?.seo?.ogImage?.url) ||
    (typeof page?.headerImage === 'object' && page?.headerImage?.url) ||
    page?.headerImageUrl ||
    '/images/lovixa-hero-banner-products.jpg'

  return buildPageMetadata({
    title: page?.seo?.metaTitle || 'Shipping Policy | LOVIXA COSMETIC',
    description:
      page?.seo?.metaDescription ||
      page?.subtitle ||
      'Detailed shipping guidelines, dispatch timeframes, and pan-India delivery details for LOVIXA orders.',
    path: '/shipping-policy',
    customCanonical: page?.seo?.canonicalUrl,
    baseUrlOverride: seoSettings.canonicalBaseUrl,
    keywords: page?.seo?.focusKeywords,
    image: headerImg,
    imageAlt: page?.title || 'LOVIXA Shipping Policy',
    noIndex: Boolean(page?.seo?.noIndex),
  })
}

export default async function ShippingPolicyPage() {
  const isDraftPreview = await isVerifiedAdminDraftPreview()
  const { page, isExplicitlyUnpublished } = await getPublicPageResolution('shipping-policy', {
    draft: isDraftPreview,
  })
  if (!isDraftPreview && isExplicitlyUnpublished) {
    notFound()
  }

  const blocks =
    Array.isArray(page?.layout) && page.layout.length > 0
      ? page.layout
      : buildPolicyLayoutFromLegacy('shipping-policy', page)

  const webPageJsonLd = generateWebPageJsonLd({
    name: page?.title || 'Shipping Policy — LOVIXA COSMETIC',
    description:
      page?.seo?.metaDescription ||
      page?.subtitle ||
      'Detailed shipping guidelines, dispatch timeframes, and pan-India delivery details for LOVIXA orders.',
    url: '/shipping-policy',
    ...(page?.updatedAt ? { dateModified: page.updatedAt } : {}),
  })

  const breadcrumbsJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', item: '/' },
    { name: 'Shipping Policy', item: '/shipping-policy' },
  ])

  return (
    <CmsPageShell
      blocks={blocks}
      pageTitle={page?.title}
      pageStatus={page?._status}
      isDraftPreview={isDraftPreview}
      previewRedirectPath="/shipping-policy"
      jsonLdScripts={[webPageJsonLd, breadcrumbsJsonLd]}
      updatedAt={page?.updatedAt}
      showLastUpdated={false}
      wrapperClassName="bg-[#FBF6F8] min-h-[75vh] py-6 sm:py-10 text-[#2B1822]"
    />
  )
}
