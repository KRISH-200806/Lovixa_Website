import { CORE_INDEXABLE_ROUTES, getPublicIndexableInventory } from '@/lib/seo/public-index'
import { getStoreSettings } from '@/lib/cms/queries'
import { SITE_DESCRIPTION, SITE_NAME, buildCanonicalUrl } from '@/lib/seo-constants'

export const revalidate = 300

/**
 * llms.txt — machine-readable site summary for LLM/answer-engine crawlers.
 * Built from the exact same `getPublicIndexableInventory()` query helper as `/sitemap.xml`
 * so published, indexable routes never drift.
 */
export async function GET() {
  const [inventory, storeSettings] = await Promise.all([
    getPublicIndexableInventory(),
    getStoreSettings(),
  ])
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

  const storeData = (storeSettings || {}) as {
    contact?: {
      phone?: string | null
      email?: string | null
      address?: string | null
      supportHours?: string | null
      whatsappNumber?: string | null
    } | null
    shipping?: {
      flatRate?: number | null
      deliveryTimeline?: string | null
      shippingPolicyNote?: string | null
    } | null
  }

  const contactPhone = storeData.contact?.phone || '+91 97124 60509'
  const contactEmail = storeData.contact?.email || 'lovixacosmetic@gmail.com'
  const contactAddress =
    storeData.contact?.address ||
    'Yogi Chowk Rd, Jai Bhawani Society, Punagam, Varachha, Surat, Gujarat 395011, India'
  const supportHours = storeData.contact?.supportHours || 'Mon - Sat: 10:00 AM – 6:00 PM'
  const shippingNote =
    storeData.shipping?.shippingPolicyNote ||
    'Pan-India express delivery in 3–5 business days across serviceable pin codes.'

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
    const sizeText = prod.size ? ` (${prod.size})` : ''
    const priceText = typeof prod.price === 'number' && prod.price > 0 ? ` — ₹${prod.price}` : ''
    return `- [${prod.title}${sizeText}${priceText}](${url}): ${prod.shortDescription || prod.title}`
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
    '## Brand & Store Overview',
    '',
    `- Brand Name: ${SITE_NAME}`,
    `- Origin & Dispatch: ${contactAddress}`,
    `- Focus: Botanical-rich hair care essentials (Rosemary & Methi Dana Shampoo, 14-Herb Rosemary Hair Oil, and Hair Care Duo) for natural, untreated hair.`,
    `- Customer Support: ${contactPhone} | ${contactEmail} (${supportHours})`,
    `- Shipping: ${shippingNote}`,
    `- Sitemap: ${buildCanonicalUrl('/sitemap.xml', null, baseUrl)}`,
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
