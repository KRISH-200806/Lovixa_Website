import { Suspense } from 'react'
import type { Metadata } from 'next'
import { getBlogPosts } from '@/lib/cms/blog'
import { getStorefrontSEOSettings } from '@/lib/cms/products'
import { getPageBySlug } from '@/lib/cms/pages'
import { getBlogSettingsData } from '@/lib/cms/layout'
import { BLOG_ARCHIVE_DEFAULTS, resolveArchivePageData } from '@/lib/cms/archive-cms'
import { BlogListClient } from '@/components/blog/BlogListClient'
import { BlogListSkeleton } from '@/components/skeletons/StoreSkeletons'
import { LastUpdatedStamp } from '@/components/common/LastUpdatedStamp'
import { JsonLd } from '@/lib/seo/jsonld'
import { buildPageMetadata } from '@/lib/seo-meta'
import {
  generateBreadcrumbJsonLd,
  generateCollectionPageJsonLd,
} from '@/lib/seo/schema'

export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  const [blogPage, seo] = await Promise.all([
    getPageBySlug('blog', { draft: false }),
    getStorefrontSEOSettings(),
  ])
  const resolved = resolveArchivePageData(blogPage, BLOG_ARCHIVE_DEFAULTS)

  return buildPageMetadata({
    title: resolved.seo.title,
    description: resolved.seo.description,
    path: '/blog',
    customCanonical: resolved.seo.canonicalUrl,
    baseUrlOverride: seo.canonicalBaseUrl,
    keywords: resolved.seo.keywords,
    image: resolved.seo.image,
    imageAlt: resolved.seo.imageAlt,
    noIndex: resolved.seo.noIndex,
  })
}

export default async function BlogIndexPage() {
  const [result, blogPage, blogSettings] = await Promise.all([
    getBlogPosts({ limit: 50 }),
    getPageBySlug('blog', { draft: false }),
    getBlogSettingsData(),
  ])
  const resolved = resolveArchivePageData(blogPage, BLOG_ARCHIVE_DEFAULTS)

  const collectionJsonLd = generateCollectionPageJsonLd({
    name: 'Hair Wellness Journal — LOVIXA COSMETIC',
    description:
      resolved.seo.description ||
      'Ayurvedic hair care rituals, botanical ingredient guides, and scalp wellness articles.',
    url: '/blog',
    ...(blogPage?.updatedAt ? { dateModified: blogPage.updatedAt } : {}),
    items: result.docs.map((post) => ({
      name: post.title,
      url: `/blog/${post.slug}`,
    })),
  })

  const breadcrumbsJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', item: '/' },
    { name: 'Hair Wellness Journal', item: '/blog' },
  ])

  return (
    <>
      <JsonLd data={[collectionJsonLd, breadcrumbsJsonLd]} />
      <Suspense fallback={<BlogListSkeleton />}>
        <BlogListClient
          initialPosts={result.docs}
          banner={resolved.banner}
          blogSettings={blogSettings}
        />
      </Suspense>
      {blogPage?.updatedAt && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6 bg-[#FBF6F8]">
          <LastUpdatedStamp date={blogPage.updatedAt} />
        </div>
      )}
    </>
  )
}
