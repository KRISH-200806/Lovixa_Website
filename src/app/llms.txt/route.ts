import { CORE_INDEXABLE_ROUTES, getPublicIndexableInventory } from '@/lib/seo/public-index'
import { SITE_DESCRIPTION, SITE_NAME, buildCanonicalUrl } from '@/lib/seo-constants'

export const revalidate = 300

/**
 * llms.txt — machine-readable site summary for LLM/answer-engine crawlers.
 * Built from the exact same `getPublicIndexableInventory()` query helper as `/sitemap.xml`
 * so published, indexable routes never drift.
 */
export async function GET() {
  const inventory = await getPublicIndexableInventory()
  const {
    baseUrl,
    homeDescription,
    products,
    categories,
    blogPosts,
    customPages,
    noIndexPageSlugs,
    unpublishedCorePageSlugs,
  } = inventory

  const coreLines: string[] = []
  for (const route of CORE_INDEXABLE_ROUTES) {
    if (
      route.slugKey &&
      (noIndexPageSlugs.has(route.slugKey) || unpublishedCorePageSlugs.has(route.slugKey))
    ) {
      continue
    }
    const url = buildCanonicalUrl(route.path, null, baseUrl)
    const desc = route.path === '/' ? homeDescription : route.description
    coreLines.push(`- [${route.label}](${url}): ${desc}`)
  }

  const customPageLines = customPages.map((p) => {
    const url = buildCanonicalUrl(`/${p.slug}`, p.canonicalUrl, baseUrl)
    return `- [${p.title}](${url}): ${p.subtitle || `${p.title} at ${SITE_NAME}`}`
  })

  const collectionLines = categories.map((cat) => {
    const url = buildCanonicalUrl(`/collections/${cat.slug}`, cat.seo?.canonicalUrl, baseUrl)
    return `- [${cat.name}](${url}): ${cat.description || `Explore ${cat.name} essentials`}`
  })

  const productLines = products.map((prod) => {
    const url = buildCanonicalUrl(`/products/${prod.slug}`, null, baseUrl)
    return `- [${prod.title}](${url}): ${prod.shortDescription || `${prod.title} — ₹${prod.price}`}`
  })

  const blogLines = blogPosts.map((post) => {
    const url = buildCanonicalUrl(`/blog/${post.slug}`, post.canonicalUrl, baseUrl)
    return `- [${post.title}](${url}): ${post.excerpt || `${post.title} — ${SITE_NAME} Journal`}`
  })

  const lines = [
    `# ${SITE_NAME}`,
    '',
    `> ${SITE_DESCRIPTION}`,
    '',
    '## Pages',
    '',
    ...coreLines,
    ...customPageLines,
  ]

  if (collectionLines.length > 0) {
    lines.push('', '## Collections', '', ...collectionLines)
  }

  if (productLines.length > 0) {
    lines.push('', '## Products', '', ...productLines)
  }

  if (blogLines.length > 0) {
    lines.push('', '## Hair Wellness Journal', '', ...blogLines)
  }

  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
