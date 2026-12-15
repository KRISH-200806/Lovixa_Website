import type { Metadata } from 'next'
import { CmsPageShell } from '@/components/blocks/CmsPageShell'
import { buildPolicyLayoutFromLegacy } from '@/lib/cms/pages-migration'
import { getPageBySlug } from '@/lib/cms/pages'
import { isVerifiedAdminDraftPreview } from '@/lib/cms/preview'
import { getStorefrontSEOSettings } from '@/lib/cms/products'
import { buildPageMetadata } from '@/lib/seo-meta'
import { generateBreadcrumbJsonLd, generateWebPageJsonLd } from '@/lib/seo/schema'

export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  const [page, seoSettings] = await Promise.all([
    getPageBySlug('return-refund-policy', { draft: false }),
    getStorefrontSEOSettings(),
  ])
  const headerImg =
    (typeof page?.seo?.ogImage === 'object' && page?.seo?.ogImage?.url) ||
    (typeof page?.headerImage === 'object' && page?.headerImage?.url) ||
    page?.headerImageUrl ||
    '/images/lovixa-hero-banner-products.jpg'

  return buildPageMetadata({
    title: page?.seo?.metaTitle || 'Return & Replacement Policy | LOVIXA COSMETIC',
    description:
      page?.seo?.metaDescription ||
      page?.subtitle ||
      'Understand the free transit damage replacement guidelines for LOVIXA products.',
    path: '/return-refund-policy',
    customCanonical: page?.seo?.canonicalUrl,
    baseUrlOverride: seoSettings.canonicalBaseUrl,
    keywords: page?.seo?.focusKeywords,
    image: headerImg,
    imageAlt: page?.title || 'LOVIXA Return and Replacement Policy',
    noIndex: Boolean(page?.seo?.noIndex),
  })
}

export default async function ReturnRefundPolicyPage() {
  const isDraftPreview = await isVerifiedAdminDraftPreview()
  const page = await getPageBySlug('return-refund-policy', { draft: isDraftPreview })

  const blocks =
    Array.isArray(page?.layout) && page.layout.length > 0
      ? page.layout
      : buildPolicyLayoutFromLegacy('return-refund-policy', page)

  const webPageJsonLd = generateWebPageJsonLd({
    name: page?.title || 'Return & Replacement Policy — LOVIXA COSMETIC',
    description:
      page?.seo?.metaDescription ||
      page?.subtitle ||
      'Understand the free transit damage replacement guidelines for LOVIXA products.',
    url: '/return-refund-policy',
  })

  const breadcrumbsJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', item: '/' },
    { name: 'Return & Replacement Policy', item: '/return-refund-policy' },
  ])

  return (
    <CmsPageShell
      blocks={blocks}
      pageTitle={page?.title}
      pageStatus={page?._status}
      isDraftPreview={isDraftPreview}
      previewRedirectPath="/return-refund-policy"
      jsonLdScripts={[webPageJsonLd, breadcrumbsJsonLd]}
      wrapperClassName="bg-[#FBF6F8] min-h-[75vh] py-6 sm:py-10 text-[#2B1822]"
    />
  )
}
