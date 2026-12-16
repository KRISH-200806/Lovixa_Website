import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CmsPageShell } from '@/components/blocks/CmsPageShell'
import { buildContactLayoutFromLegacy } from '@/lib/cms/pages-migration'
import { getPublicPageResolution } from '@/lib/cms/pages'
import { isVerifiedAdminDraftPreview } from '@/lib/cms/preview'
import { getStorefrontSEOSettings } from '@/lib/cms/products'
import { buildPageMetadata } from '@/lib/seo-meta'
import { generateBreadcrumbJsonLd, generateWebPageJsonLd } from '@/lib/seo/schema'

export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  const [{ page, isExplicitlyUnpublished }, seoSettings] = await Promise.all([
    getPublicPageResolution('contact', { draft: false }),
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
    '/images/lovixa-panoramic-hero.jpg'

  return buildPageMetadata({
    title: page?.seo?.metaTitle || 'Contact Us | LOVIXA COSMETIC Concierge & Customer Care',
    description:
      page?.seo?.metaDescription ||
      page?.subtitle ||
      'Connect with LOVIXA COSMETIC in Surat, Gujarat. Speak to our hair care team, track orders, or request assistance.',
    path: '/contact',
    customCanonical: page?.seo?.canonicalUrl,
    baseUrlOverride: seoSettings.canonicalBaseUrl,
    keywords: page?.seo?.focusKeywords,
    image: headerImg,
    imageAlt: page?.title || 'Contact LOVIXA COSMETIC',
    noIndex: Boolean(page?.seo?.noIndex),
  })
}

export default async function ContactPage() {
  const isDraftPreview = await isVerifiedAdminDraftPreview()
  const { page, isExplicitlyUnpublished } = await getPublicPageResolution('contact', {
    draft: isDraftPreview,
  })
  if (!isDraftPreview && isExplicitlyUnpublished) {
    notFound()
  }

  const blocks =
    Array.isArray(page?.layout) && page.layout.length > 0
      ? page.layout
      : buildContactLayoutFromLegacy(page)

  const contactJsonLd = generateWebPageJsonLd({
    name: page?.title || 'Contact Us — LOVIXA COSMETIC',
    description:
      page?.seo?.metaDescription ||
      page?.subtitle ||
      'Connect with LOVIXA COSMETIC for product guidance and order support.',
    url: '/contact',
    type: 'ContactPage',
    ...(page?.updatedAt ? { dateModified: page.updatedAt } : {}),
  })

  const breadcrumbsJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', item: '/' },
    { name: 'Contact Us', item: '/contact' },
  ])

  return (
    <CmsPageShell
      blocks={blocks}
      pageTitle={page?.title}
      pageStatus={page?._status}
      isDraftPreview={isDraftPreview}
      previewRedirectPath="/contact"
      jsonLdScripts={[contactJsonLd, breadcrumbsJsonLd]}
      updatedAt={page?.updatedAt}
    />
  )
}
