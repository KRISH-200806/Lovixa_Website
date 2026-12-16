import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CmsPageShell } from '@/components/blocks/CmsPageShell'
import { buildGenericLayoutFromLegacy } from '@/lib/cms/pages-migration'
import { getPageBySlug, getPublishedCustomPageSlugs } from '@/lib/cms/pages'
import { isReservedPageSlug } from '@/lib/cms/slug'
import { isVerifiedAdminDraftPreview } from '@/lib/cms/preview'
import { getStorefrontSEOSettings } from '@/lib/cms/products'
import { buildPageMetadata } from '@/lib/seo-meta'
import { generateBreadcrumbJsonLd, generateWebPageJsonLd } from '@/lib/seo/schema'

export const revalidate = 300
export const dynamicParams = true

export async function generateStaticParams() {
  const slugs = await getPublishedCustomPageSlugs()
  return slugs.map((slug) => ({ slug }))
}

type DynamicPageProps = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: DynamicPageProps): Promise<Metadata> {
  const { slug } = await params
  if (isReservedPageSlug(slug)) {
    return {
      title: 'Page Not Found',
      robots: { index: false, follow: false },
    }
  }
  const [page, seoSettings] = await Promise.all([
    getPageBySlug(slug, { draft: false }),
    getStorefrontSEOSettings(),
  ])

  if (!page || page.isPublished === false || page._status === 'draft') {
    return {
      title: 'Page Not Found',
      robots: { index: false, follow: false },
    }
  }

  const title = page.seo?.metaTitle || `${page.title} | LOVIXA COSMETIC`
  const description =
    page.seo?.metaDescription ||
    page.subtitle ||
    `Read about ${page.title} at LOVIXA COSMETIC — Ayurvedic and Botanical Hair Care Essentials.`

  const ogImageUrl =
    (typeof page.seo?.ogImage === 'object' && page.seo?.ogImage?.url) ||
    (typeof page.headerImage === 'object' && page.headerImage?.url) ||
    page.headerImageUrl ||
    '/images/lovixa-og.jpg'

  return buildPageMetadata({
    title,
    description,
    path: `/${slug}`,
    customCanonical: page.seo?.canonicalUrl,
    baseUrlOverride: seoSettings.canonicalBaseUrl,
    keywords: page.seo?.focusKeywords,
    image: ogImageUrl,
    imageAlt: page.title,
    noIndex: Boolean(page.seo?.noIndex),
  })
}

export default async function GenericDynamicPage({ params }: DynamicPageProps) {
  const { slug } = await params
  if (isReservedPageSlug(slug)) {
    notFound()
  }
  const isDraftPreview = await isVerifiedAdminDraftPreview()
  const page = await getPageBySlug(slug, { draft: isDraftPreview })

  if (!page || (!isDraftPreview && (page.isPublished === false || page._status === 'draft'))) {
    notFound()
  }

  const blocks =
    Array.isArray(page.layout) && page.layout.length > 0
      ? page.layout
      : buildGenericLayoutFromLegacy(page)

  const webPageJsonLd = generateWebPageJsonLd({
    name: page.title,
    description:
      page.seo?.metaDescription ||
      page.subtitle ||
      `${page.title} — LOVIXA COSMETIC`,
    url: `/${slug}`,
  })

  const breadcrumbsJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', item: '/' },
    { name: page.title, item: `/${slug}` },
  ])

  return (
    <CmsPageShell
      blocks={blocks}
      pageTitle={page.title}
      pageStatus={page._status}
      isDraftPreview={isDraftPreview}
      previewRedirectPath={`/${slug}`}
      jsonLdScripts={[webPageJsonLd, breadcrumbsJsonLd]}
      wrapperClassName="bg-[#FBF6F8] min-h-[75vh] py-6 sm:py-10 text-[#2B1822]"
    />
  )
}
