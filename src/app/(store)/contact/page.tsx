import type { Metadata } from 'next'
import { getPageBySlug } from '@/lib/cms/pages'
import { getStorefrontSEOSettings } from '@/lib/cms/products'
import { ContactFormClient } from '@/components/forms/ContactFormClient'
import { buildPageMetadata } from '@/lib/seo-meta'
import { generateBreadcrumbJsonLd, generateWebPageJsonLd } from '@/lib/seo/schema'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function generateMetadata(): Promise<Metadata> {
  const [page, seoSettings] = await Promise.all([
    getPageBySlug('contact'),
    getStorefrontSEOSettings(),
  ])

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
  const page = await getPageBySlug('contact')

  const contactJsonLd = generateWebPageJsonLd({
    name: page?.title || 'Contact Us — LOVIXA COSMETIC',
    description:
      page?.seo?.metaDescription ||
      page?.subtitle ||
      'Connect with LOVIXA COSMETIC for product guidance and order support.',
    url: '/contact',
    type: 'ContactPage',
  })

  const breadcrumbsJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', item: '/' },
    { name: 'Contact Us', item: '/contact' },
  ])

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd) }}
      />
      <ContactFormClient page={page} />
    </>
  )
}
