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
    getPageBySlug('privacy-policy', { draft: false }),
    getStorefrontSEOSettings(),
  ])
  const headerImg =
    (typeof page?.seo?.ogImage === 'object' && page?.seo?.ogImage?.url) ||
    (typeof page?.headerImage === 'object' && page?.headerImage?.url) ||
    page?.headerImageUrl ||
    '/images/lovixa-panoramic-hero.jpg'

  return buildPageMetadata({
    title: page?.seo?.metaTitle || 'Privacy Policy | LOVIXA COSMETIC',
    description:
      page?.seo?.metaDescription ||
      page?.subtitle ||
      'Understand how LOVIXA COSMETIC handles, protects, and respects your personal customer data.',
    path: '/privacy-policy',
    customCanonical: page?.seo?.canonicalUrl,
    baseUrlOverride: seoSettings.canonicalBaseUrl,
    keywords: page?.seo?.focusKeywords,
    image: headerImg,
    imageAlt: page?.title || 'LOVIXA Privacy Policy',
    noIndex: Boolean(page?.seo?.noIndex),
  })
}

export default async function PrivacyPolicyPage() {
  const isDraftPreview = await isVerifiedAdminDraftPreview()
  const page = await getPageBySlug('privacy-policy', { draft: isDraftPreview })

  const blocks =
    Array.isArray(page?.layout) && page.layout.length > 0
      ? page.layout
      : buildPolicyLayoutFromLegacy('privacy-policy', page)

  const webPageJsonLd = generateWebPageJsonLd({
    name: page?.title || 'Privacy Policy — LOVIXA COSMETIC',
    description:
      page?.seo?.metaDescription ||
      page?.subtitle ||
      'Understand how LOVIXA COSMETIC handles, protects, and respects your personal customer data.',
    url: '/privacy-policy',
  })

  const breadcrumbsJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', item: '/' },
    { name: 'Privacy Policy', item: '/privacy-policy' },
  ])

  return (
    <CmsPageShell
      blocks={blocks}
      pageTitle={page?.title}
      pageStatus={page?._status}
      isDraftPreview={isDraftPreview}
      previewRedirectPath="/privacy-policy"
      jsonLdScripts={[webPageJsonLd, breadcrumbsJsonLd]}
      wrapperClassName="bg-[#FBF6F8] min-h-[75vh] py-6 sm:py-10 text-[#2B1822]"
    />
  )
}
