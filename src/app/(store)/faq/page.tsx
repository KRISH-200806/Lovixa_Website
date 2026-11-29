import type { Metadata } from 'next'
import { getPageBySlug } from '@/lib/cms/pages'
import { getStorefrontSEOSettings } from '@/lib/cms/products'
import { FAQClient, DEFAULT_FAQS } from '@/components/faq/FAQClient'
import { buildPageMetadata } from '@/lib/seo-meta'
import { generateBreadcrumbJsonLd, generateFaqJsonLd } from '@/lib/seo/schema'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function generateMetadata(): Promise<Metadata> {
  const [page, seoSettings] = await Promise.all([
    getPageBySlug('faq'),
    getStorefrontSEOSettings(),
  ])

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
  const page = await getPageBySlug('faq')

  const faqItems =
    page?.faqItems && page.faqItems.length > 0 ? page.faqItems : DEFAULT_FAQS

  const faqSchema = generateFaqJsonLd(faqItems)
  const breadcrumbsJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', item: '/' },
    { name: 'FAQs', item: '/faq' },
  ])

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd) }}
      />
      <FAQClient page={page} />
    </>
  )
}
