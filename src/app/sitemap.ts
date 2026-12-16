import type { MetadataRoute } from 'next'
import {
  getStorefrontProducts,
  getStorefrontCategories,
  getStorefrontSEOSettings,
} from '@/lib/cms/products'
import { getPayloadCached } from '@/lib/cms/get-payload-cached'
import { buildCanonicalUrl, getCanonicalBaseUrl } from '@/lib/seo-constants'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [seo, products, categories] = await Promise.all([
    getStorefrontSEOSettings(),
    getStorefrontProducts({ limit: 500 }),
    getStorefrontCategories(),
  ])

  const baseUrl = getCanonicalBaseUrl(seo.canonicalBaseUrl)
  const seenUrls = new Set<string>()
  const entries: MetadataRoute.Sitemap = []

  const addEntry = (entry: MetadataRoute.Sitemap[number]) => {
    if (!entry.url || seenUrls.has(entry.url)) return
    seenUrls.add(entry.url)
    entries.push(entry)
  }

  interface SitemapCmsDoc {
    slug?: string | null
    publishedAt?: string | null
    updatedAt?: string | null
    seo?: { canonicalUrl?: string | null; noIndex?: boolean | null } | null
  }

  // Fetch CMS pages & blogs in parallel for accurate lastModified & noIndex exclusion
  const pageUpdatedAtMap = new Map<string, Date>()
  const noIndexPageSlugs = new Set<string>()
  const noIndexProductSlugs = new Set<string>()
  let blogDocs: SitemapCmsDoc[] = []
  let pageDocs: SitemapCmsDoc[] = []
  let homepageUpdatedAt: Date | undefined

  try {
    const payload = await getPayloadCached()

    const [blogsResult, pagesResult, productsSeoResult, homepageGlobal] = await Promise.all([
      payload
        .find({
          collection: 'blog-posts',
          where: {
            and: [
              { status: { equals: 'published' } },
              { isPublished: { equals: true } },
            ],
          },
          depth: 0,
          limit: 500,
          overrideAccess: true,
        })
        .catch(() => ({ docs: [] as SitemapCmsDoc[] })),
      payload
        .find({
          collection: 'pages',
          where: {
            and: [
              { _status: { not_equals: 'draft' } },
              { isPublished: { not_equals: false } },
            ],
          },
          depth: 0,
          limit: 500,
          draft: false,
          overrideAccess: true,
        })
        .catch(() => ({ docs: [] as SitemapCmsDoc[] })),
      payload
        .find({
          collection: 'products',
          where: { isPublished: { equals: true } },
          depth: 0,
          limit: 500,
          select: { slug: true, seo: true, updatedAt: true },
          overrideAccess: true,
        })
        .catch(() => ({ docs: [] as SitemapCmsDoc[] })),
      payload
        .findGlobal({
          slug: 'homepage',
          depth: 0,
          overrideAccess: true,
        })
        .catch(() => null),
    ])

    blogDocs = (blogsResult.docs || []) as unknown as SitemapCmsDoc[]
    pageDocs = (pagesResult.docs || []) as unknown as SitemapCmsDoc[]

    const homepageDoc = homepageGlobal as { updatedAt?: string | null } | null
    if (homepageDoc?.updatedAt) {
      homepageUpdatedAt = new Date(homepageDoc.updatedAt)
    }

    for (const prod of productsSeoResult.docs || []) {
      if (prod?.seo?.noIndex && prod?.slug) {
        noIndexProductSlugs.add(String(prod.slug))
      }
    }

    for (const p of pageDocs) {
      if (!p?.slug) continue
      const slug = String(p.slug)
      if (p.seo?.noIndex) {
        noIndexPageSlugs.add(slug)
      }
      if (p.updatedAt) {
        pageUpdatedAtMap.set(slug, new Date(p.updatedAt))
      }
    }
  } catch (err) {
    console.warn('[sitemap] Failed to fetch dynamic CMS metadata:', err)
  }

  // 1. Core public storefront routes
  const coreStaticRoutes: Array<{
    path: string
    slugKey?: string
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']
    priority: number
    lastModified?: Date
  }> = [
      { path: '/', changeFrequency: 'daily', priority: 1.0, lastModified: homepageUpdatedAt },
      { path: '/products', slugKey: 'products', changeFrequency: 'daily', priority: 0.9 },
      { path: '/blog', slugKey: 'blog', changeFrequency: 'daily', priority: 0.8 },
      { path: '/about', slugKey: 'about', changeFrequency: 'monthly', priority: 0.7 },
      { path: '/contact', slugKey: 'contact', changeFrequency: 'monthly', priority: 0.6 },
      { path: '/faq', slugKey: 'faq', changeFrequency: 'weekly', priority: 0.6 },
      { path: '/shipping-policy', slugKey: 'shipping-policy', changeFrequency: 'monthly', priority: 0.4 },
      { path: '/return-refund-policy', slugKey: 'return-refund-policy', changeFrequency: 'monthly', priority: 0.4 },
      { path: '/privacy-policy', slugKey: 'privacy-policy', changeFrequency: 'monthly', priority: 0.3 },
      { path: '/terms-conditions', slugKey: 'terms-conditions', changeFrequency: 'monthly', priority: 0.3 },
    ]

  for (const route of coreStaticRoutes) {
    if (route.slugKey && noIndexPageSlugs.has(route.slugKey)) continue
    const lastMod = route.lastModified || (route.slugKey ? pageUpdatedAtMap.get(route.slugKey) : undefined)
    addEntry({
      url: buildCanonicalUrl(route.path, null, baseUrl),
      ...(lastMod ? { lastModified: lastMod } : {}),
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })
  }

  // 2. Category / Collection routes
  for (const cat of categories) {
    if (!cat.slug || cat.seo?.noIndex) continue
    addEntry({
      url: buildCanonicalUrl(`/collections/${cat.slug}`, cat.seo?.canonicalUrl, baseUrl),
      ...(cat.updatedAt ? { lastModified: new Date(cat.updatedAt) } : {}),
      changeFrequency: 'weekly',
      priority: 0.8,
    })
  }

  // 3. Published, indexable Product routes
  for (const prod of products) {
    if (!prod.slug || prod.isPublished === false || noIndexProductSlugs.has(prod.slug)) continue
    addEntry({
      url: buildCanonicalUrl(`/products/${prod.slug}`, null, baseUrl),
      ...(prod.updatedAt ? { lastModified: new Date(prod.updatedAt) } : {}),
      changeFrequency: 'daily',
      priority: 0.9,
    })
  }

  // 4. Published, indexable Blog Post routes
  for (const doc of blogDocs) {
    if (!doc?.slug || doc?.seo?.noIndex) continue
    addEntry({
      url: buildCanonicalUrl(`/blog/${doc.slug}`, doc.seo?.canonicalUrl, baseUrl),
      ...(doc.updatedAt ? { lastModified: new Date(doc.updatedAt) } : doc.publishedAt ? { lastModified: new Date(doc.publishedAt) } : {}),
      changeFrequency: 'weekly',
      priority: 0.7,
    })
  }

  // 5. Additional published, indexable custom CMS Pages (excluding reserved/alias/private slugs)
  const reservedSlugs = new Set([
    '',
    'home',
    'about',
    'our-story',
    'contact',
    'faq',
    'shipping-policy',
    'return-refund-policy',
    'refund-policy',
    'privacy-policy',
    'terms-conditions',
    'terms',
    'products',
    'collections',
    'blog',
    'cart',
    'checkout',
    'account',
    'login',
    'register',
    'wishlist',
    'admin',
    'setup',
  ])

  for (const doc of pageDocs) {
    if (!doc?.slug || doc?.seo?.noIndex) continue
    const slug = String(doc.slug).replace(/^\/+/, '')
    if (reservedSlugs.has(slug)) continue
    addEntry({
      url: buildCanonicalUrl(`/${slug}`, doc.seo?.canonicalUrl, baseUrl),
      ...(doc.updatedAt ? { lastModified: new Date(doc.updatedAt) } : {}),
      changeFrequency: 'monthly',
      priority: 0.5,
    })
  }

  return entries
}
