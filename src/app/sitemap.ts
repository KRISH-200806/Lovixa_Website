import type { MetadataRoute } from 'next'
import { CORE_INDEXABLE_ROUTES, getPublicIndexableInventory } from '@/lib/seo/public-index'
import { buildCanonicalUrl } from '@/lib/seo-constants'

export const revalidate = 300

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const inventory = await getPublicIndexableInventory()
  const {
    baseUrl,
    homepageUpdatedAt,
    products,
    categories,
    blogPosts,
    customPages,
    pageUpdatedAtMap,
    noIndexPageSlugs,
    unpublishedCorePageSlugs,
  } = inventory

  const seenUrls = new Set<string>()
  const entries: MetadataRoute.Sitemap = []

  const addEntry = (entry: MetadataRoute.Sitemap[number]) => {
    if (!entry.url || seenUrls.has(entry.url)) return
    seenUrls.add(entry.url)
    entries.push(entry)
  }

  // 1. Core public storefront routes
  for (const route of CORE_INDEXABLE_ROUTES) {
    if (
      route.slugKey &&
      (noIndexPageSlugs.has(route.slugKey) || unpublishedCorePageSlugs.has(route.slugKey))
    ) {
      continue
    }
    const lastMod =
      route.path === '/'
        ? homepageUpdatedAt
        : route.slugKey
          ? pageUpdatedAtMap.get(route.slugKey)
          : undefined

    addEntry({
      url: buildCanonicalUrl(route.path, null, baseUrl),
      ...(lastMod ? { lastModified: lastMod } : {}),
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })
  }

  // 2. Category / Collection routes
  for (const cat of categories) {
    addEntry({
      url: buildCanonicalUrl(`/collections/${cat.slug}`, cat.seo?.canonicalUrl, baseUrl),
      ...(cat.updatedAt ? { lastModified: new Date(cat.updatedAt) } : {}),
      changeFrequency: 'weekly',
      priority: 0.8,
    })
  }

  // 3. Published, indexable Product routes
  for (const prod of products) {
    addEntry({
      url: buildCanonicalUrl(`/products/${prod.slug}`, null, baseUrl),
      ...(prod.updatedAt ? { lastModified: new Date(prod.updatedAt) } : {}),
      changeFrequency: 'daily',
      priority: 0.9,
    })
  }

  // 4. Published, indexable Blog Post routes
  for (const doc of blogPosts) {
    addEntry({
      url: buildCanonicalUrl(`/blog/${doc.slug}`, doc.canonicalUrl, baseUrl),
      ...(doc.updatedAt
        ? { lastModified: new Date(doc.updatedAt) }
        : doc.publishedAt
          ? { lastModified: new Date(doc.publishedAt) }
          : {}),
      changeFrequency: 'weekly',
      priority: 0.7,
    })
  }

  // 5. Additional published, indexable custom CMS Pages
  for (const doc of customPages) {
    addEntry({
      url: buildCanonicalUrl(`/${doc.slug}`, doc.canonicalUrl, baseUrl),
      ...(doc.updatedAt ? { lastModified: new Date(doc.updatedAt) } : {}),
      changeFrequency: 'monthly',
      priority: 0.5,
    })
  }

  return entries
}
