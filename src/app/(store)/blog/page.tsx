import type { Metadata } from 'next'
import { getBlogPosts } from '@/lib/cms/blog'
import { getStorefrontSEOSettings } from '@/lib/cms/products'
import { BlogListClient } from '@/components/blog/BlogListClient'
import { buildPageMetadata } from '@/lib/seo-meta'
import {
  generateBreadcrumbJsonLd,
  generateCollectionPageJsonLd,
} from '@/lib/seo/schema'

export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getStorefrontSEOSettings()
  return buildPageMetadata({
    title: 'Hair Wellness Journal & Botanical Care Guides | LOVIXA COSMETIC',
    description:
      'Explore Ayurvedic hair care rituals, Rosemary & Methi Dana care tips, scalp wellness guides, and gentle botanical routines from LOVIXA COSMETIC.',
    path: '/blog',
    baseUrlOverride: seo.canonicalBaseUrl,
    keywords: [
      'LOVIXA hair wellness journal',
      'rosemary hair oil guide',
      'herbal hair care tips',
      'scalp care routines India',
    ],
    image: '/images/lovixa-og.jpg',
    imageAlt: 'LOVIXA Hair Wellness Journal',
  })
}

export default async function BlogIndexPage() {
  const result = await getBlogPosts({ limit: 50 })

  const collectionJsonLd = generateCollectionPageJsonLd({
    name: 'Hair Wellness Journal — LOVIXA COSMETIC',
    description:
      'Ayurvedic hair care rituals, botanical ingredient guides, and scalp wellness articles.',
    url: '/blog',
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd) }}
      />
      <BlogListClient initialPosts={result.docs} />
    </>
  )
}
