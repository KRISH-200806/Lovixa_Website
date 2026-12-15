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
    getPageBySlug('terms-conditions', { draft: false }),
    getStorefrontSEOSettings(),
  ])
  const headerImg =
    (typeof page?.seo?.ogImage === 'object' && page?.seo?.ogImage?.url) ||
    (typeof page?.headerImage === 'object' && page?.headerImage?.url) ||
    page?.headerImageUrl ||
    '/images/lovixa-panoramic-hero.jpg'

  return buildPageMetadata({
    title: page?.seo?.metaTitle || 'Terms & Conditions | LOVIXA COSMETIC',
    description:
      page?.seo?.metaDescription ||
      page?.subtitle ||
      'Terms of service and purchasing conditions for LOVIXA COSMETIC website visitors and customers.',
    path: '/terms-conditions',
    customCanonical: page?.seo?.canonicalUrl,
    baseUrlOverride: seoSettings.canonicalBaseUrl,
    keywords: page?.seo?.focusKeywords,
    image: headerImg,
    imageAlt: page?.title || 'LOVIXA Terms and Conditions',
    noIndex: Boolean(page?.seo?.noIndex),
  })
}

export default async function TermsConditionsPage() {
  const isDraftPreview = await isVerifiedAdminDraftPreview()
  const page = await getPageBySlug('terms-conditions', { draft: isDraftPreview })

  const blocks =
    Array.isArray(page?.layout) && page.layout.length > 0
      ? page.layout
      : buildPolicyLayoutFromLegacy('terms-conditions', page)

  const webPageJsonLd = generateWebPageJsonLd({
    name: page?.title || 'Terms & Conditions — LOVIXA COSMETIC',
    description:
      page?.seo?.metaDescription ||
      page?.subtitle ||
      'Terms of service and purchasing conditions for LOVIXA COSMETIC website visitors and customers.',
    url: '/terms-conditions',
  })

  const breadcrumbsJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', item: '/' },
    { name: 'Terms & Conditions', item: '/terms-conditions' },
  ])

  return (
    <CmsPageShell
      blocks={blocks}
      pageTitle={page?.title}
      pageStatus={page?._status}
      isDraftPreview={isDraftPreview}
      previewRedirectPath="/terms-conditions"
      jsonLdScripts={[webPageJsonLd, breadcrumbsJsonLd]}
      wrapperClassName="bg-[#FBF6F8] min-h-[75vh] py-6 sm:py-10 text-[#2B1822]"
    />
  )
}
