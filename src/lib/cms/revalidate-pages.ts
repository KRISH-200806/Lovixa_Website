import { docTag, listTag } from '@/lib/cms/cache-tags'

const SLUG_ALIAS_GROUPS: readonly (readonly string[])[] = [
  ['about', 'our-story'],
  ['terms', 'terms-conditions'],
  ['return-refund-policy', 'refund-policy'],
]

/**
 * Revalidates Next.js path and tag caches for a Page document and its known route aliases.
 * Safe to call outside an active Next.js request (errors are swallowed cleanly).
 */
export async function revalidatePageCache(
  doc?: { slug?: unknown; _status?: unknown } | null,
  previousDoc?: { slug?: unknown } | null,
): Promise<void> {
  try {
    const { clearStorefrontCache } = await import('@/lib/cms/products')
    clearStorefrontCache()
  } catch {}
  try {
    const { revalidatePath, revalidateTag } = await import('next/cache')
    const slugs = new Set<string>()

    if (typeof doc?.slug === 'string' && doc.slug.trim()) {
      slugs.add(doc.slug.trim())
    }
    if (typeof previousDoc?.slug === 'string' && previousDoc.slug.trim()) {
      slugs.add(previousDoc.slug.trim())
    }

    for (const group of SLUG_ALIAS_GROUPS) {
      if (group.some((alias) => slugs.has(alias))) {
        for (const alias of group) slugs.add(alias)
      }
    }

    for (const s of slugs) {
      revalidatePath(`/${s}`)
      revalidateTag(`page-${s}`)
      revalidateTag(docTag('pages', s))
    }

    revalidatePath('/', 'layout')
    revalidatePath('/sitemap.xml')
    revalidatePath('/llms.txt')
    revalidateTag('pages')
    revalidateTag(listTag('pages'))
    revalidateTag('cms-storefront')
  } catch {
    // Next.js cache APIs are unavailable in standalone CLI scripts
  }
}
