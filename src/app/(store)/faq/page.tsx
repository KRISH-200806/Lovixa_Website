import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CmsPageShell } from '@/components/blocks/CmsPageShell'
import { DEFAULT_FAQS } from '@/lib/cms/faq-defaults'
import { buildFaqLayoutFromLegacy } from '@/lib/cms/pages-migration'
import { getPublicPageResolution, type FAQItem } from '@/lib/cms/pages'
import { isVerifiedAdminDraftPreview } from '@/lib/cms/preview'
import { getStorefrontSEOSettings } from '@/lib/cms/products'
import { buildPageMetadata } from '@/lib/seo-meta'
import { generateBreadcrumbJsonLd, generateFaqJsonLd, generateWebPageJsonLd } from '@/lib/seo/schema'

export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  const [{ page, isExplicitlyUnpublished }, seoSettings] = await Promise.all([
    getPublicPageResolution('faq', { draft: false }),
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
    '/images/lovixa-og.jpg'

  return buildPageMetadata({
    title: page?.seo?.metaTitle || 'Frequently Asked Questions | LOVIXA COSMETIC',
    description:
      page?.seo?.metaDescription ||
      page?.subtitle ||
      'Answers to your questions regarding LOVIXA herbal hair care formulations, order tracking, WhatsApp checkout, and delivery across India.',
    path: '/faq',
    customCanonical: page?.seo?.canonicalUrl,
    baseUrlOverride: seoSettings.canonicalBaseUrl,
    keywords: page?.seo?.focusKeywords,
    image: headerImg,
    imageAlt: page?.title || 'LOVIXA COSMETIC FAQs',
    noIndex: Boolean(page?.seo?.noIndex),
  })
}

export default async function FAQPage() {
  const isDraftPreview = await isVerifiedAdminDraftPreview()
  const { page, isExplicitlyUnpublished } = await getPublicPageResolution('faq', {
    draft: isDraftPreview,
  })
  if (!isDraftPreview && isExplicitlyUnpublished) {
    notFound()
  }

  const blocks =
    Array.isArray(page?.layout) && page.layout.length > 0
      ? page.layout
      : buildFaqLayoutFromLegacy(page)

  const faqBlock = blocks.find((b) => b.blockType === 'faqAccordion')
  const faqItems: FAQItem[] =
    faqBlock && Array.isArray(faqBlock.items) && faqBlock.items.length > 0
      ? (faqBlock.items as FAQItem[])
      : page?.faqItems && page.faqItems.length > 0
        ? page.faqItems
        : DEFAULT_FAQS

  const webPageSchema = generateWebPageJsonLd({
    name: page?.title || 'Frequently Asked Questions — LOVIXA COSMETIC',
    description:
      page?.seo?.metaDescription ||
      page?.subtitle ||
      'Answers to your questions regarding LOVIXA formulations, orders, and delivery.',
    url: '/faq',
    ...(page?.updatedAt ? { dateModified: page.updatedAt } : {}),
  })
  const faqSchema = generateFaqJsonLd(faqItems)
  const breadcrumbsJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', item: '/' },
    { name: 'FAQs', item: '/faq' },
  ])

  return (
    <CmsPageShell
      blocks={blocks}
      pageTitle={page?.title}
      pageStatus={page?._status}
      isDraftPreview={isDraftPreview}
      previewRedirectPath="/faq"
      jsonLdScripts={[webPageSchema, faqSchema, breadcrumbsJsonLd]}
      updatedAt={page?.updatedAt}
      wrapperClassName="bg-[#FBF6F8] min-h-[75vh] py-6 sm:py-10 text-[#2B1822]"
    />
  )
}
