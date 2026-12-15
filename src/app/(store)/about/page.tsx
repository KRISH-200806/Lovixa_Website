import type { Metadata } from 'next'
import Link from 'next/link'
import { BlockRenderer } from '@/components/blocks/BlockRenderer'
import { LivePreviewBlocks } from '@/components/blocks/LivePreviewBlocks'
import { buildAboutLayoutFromLegacy } from '@/lib/cms/about-migration'
import { getPageBySlug } from '@/lib/cms/pages'
import { isVerifiedAdminDraftPreview } from '@/lib/cms/preview'
import { getStorefrontSEOSettings } from '@/lib/cms/products'
import { buildPageMetadata } from '@/lib/seo-meta'
import { generateBreadcrumbJsonLd, generateWebPageJsonLd } from '@/lib/seo/schema'

export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  const [page, seoSettings] = await Promise.all([
    getPageBySlug('about', { draft: false }),
    getStorefrontSEOSettings(),
  ])

  const headerImg =
    (typeof page?.seo?.ogImage === 'object' && page?.seo?.ogImage?.url) ||
    (typeof page?.headerImage === 'object' && page?.headerImage?.url) ||
    page?.headerImageUrl ||
    '/images/lovixa-story.jpg'

  return buildPageMetadata({
    title: page?.seo?.metaTitle || 'Our Story & Botanical Philosophy | LOVIXA COSMETIC',
    description:
      page?.seo?.metaDescription ||
      page?.subtitle ||
      'Discover LOVIXA COSMETIC — thoughtful, nature-inspired Ayurvedic hair care formulations crafted in India.',
    path: '/about',
    customCanonical: page?.seo?.canonicalUrl,
    baseUrlOverride: seoSettings.canonicalBaseUrl,
    keywords: page?.seo?.focusKeywords,
    image: headerImg,
    imageAlt: page?.title || 'LOVIXA COSMETIC Story',
    noIndex: Boolean(page?.seo?.noIndex),
  })
}

export default async function AboutPage() {
  const isDraftPreview = await isVerifiedAdminDraftPreview()
  const page = await getPageBySlug('about', { draft: isDraftPreview })

  const blocks =
    Array.isArray(page?.layout) && page.layout.length > 0
      ? page.layout
      : buildAboutLayoutFromLegacy(page)

  const aboutPageJsonLd = generateWebPageJsonLd({
    name: page?.title || 'Our Story & Botanical Philosophy — LOVIXA COSMETIC',
    description:
      page?.seo?.metaDescription ||
      page?.subtitle ||
      'Discover LOVIXA COSMETIC — thoughtful, nature-inspired formulations crafted for gentle hair care.',
    url: '/about',
    type: 'AboutPage',
  })

  const breadcrumbsJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', item: '/' },
    { name: 'Our Story', item: '/about' },
  ])

  return (
    <div className="bg-[#FBF6F8] min-h-screen text-[#2B1822]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutPageJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd) }}
      />
      {isDraftPreview && (
        <div className="bg-[#6B2D5C] text-white text-xs py-2 px-4 flex items-center justify-center gap-4 font-sans">
          <span>
            Draft Preview Mode ({page?._status === 'draft' ? 'Unpublished Draft' : 'Live View'})
          </span>
          <Link
            href="/api/exit-preview?redirect=/about"
            className="underline font-bold hover:text-[#E8C4D4]"
          >
            Exit Preview
          </Link>
        </div>
      )}
      {isDraftPreview ? (
        <LivePreviewBlocks initialBlocks={blocks} pageTitle={page?.title} />
      ) : (
        <BlockRenderer blocks={blocks} pageTitle={page?.title} />
      )}
    </div>
  )
}
