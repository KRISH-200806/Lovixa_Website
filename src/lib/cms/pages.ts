import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import { getPayloadCached } from '@/lib/cms/get-payload-cached'
import type { PageDocument } from '@/lib/cms/pages-utils'

export {
  hasRichTextContent,
  type BrandPillar,
  type CommitmentCard,
  type ContactSocialLink,
  type FAQItem,
  type PageBlockData,
  type PageDocument,
  type PageSection,
} from '@/lib/cms/pages-utils'

function normalizePageDoc(doc: any): PageDocument {
  return {
    ...doc,
    seo: {
      metaTitle: doc.seo?.metaTitle || doc.meta?.title,
      metaDescription: doc.seo?.metaDescription || doc.meta?.description,
      focusKeywords: doc.seo?.focusKeywords,
      canonicalUrl: doc.seo?.canonicalUrl,
      ogImage: doc.seo?.ogImage || doc.meta?.image,
      noIndex: Boolean(doc.seo?.noIndex),
    },
  } as PageDocument
}

function resolveSlugAliases(slug: string): string[] {
  const targetSlugs = [slug]
  if (slug === 'about') targetSlugs.push('our-story')
  if (slug === 'our-story') targetSlugs.push('about')
  if (slug === 'terms') targetSlugs.push('terms-conditions')
  if (slug === 'terms-conditions') targetSlugs.push('terms')
  if (slug === 'refund-policy') targetSlugs.push('return-refund-policy')
  if (slug === 'return-refund-policy') targetSlugs.push('refund-policy')
  return targetSlugs
}

/**
 * Fetch a Page from Payload CMS by its slug.
 * Public calls (`draft: false`, default) strictly exclude `_status: 'draft'` and `isPublished: false`.
 * Draft preview (`draft: true`) MUST only be enabled after `isVerifiedAdminDraftPreview()` confirms an admin/editor user.
 */
export const getPageBySlug = cache(async function getPageBySlug(
  slug: string,
  options?: { draft?: boolean },
): Promise<PageDocument | null> {
  const targetSlugs = resolveSlugAliases(slug)
  const isDraftPreview = options?.draft === true

  const fetchPage = async (): Promise<PageDocument | null> => {
    try {
      const payload = await getPayloadCached()
      const result = await payload.find({
        collection: 'pages',
        where: isDraftPreview
          ? { slug: { in: targetSlugs } }
          : {
              and: [
                { slug: { in: targetSlugs } },
                { _status: { not_equals: 'draft' } },
                { isPublished: { not_equals: false } },
              ],
            },
        sort: '-updatedAt',
        depth: 1,
        limit: 1,
        draft: isDraftPreview,
        overrideAccess: true,
      })

      if (!result.docs || result.docs.length === 0) {
        return null
      }

      return normalizePageDoc(result.docs[0])
    } catch (error) {
      console.error(`[CMS] Error fetching page "${slug}":`, error)
      return null
    }
  }

  if (isDraftPreview) {
    return await fetchPage()
  }

  try {
    const cachedFn = unstable_cache(fetchPage, ['cms-page', slug], {
      revalidate: 300,
      tags: [
        'cms-storefront',
        'cms:list:pages',
        `cms:doc:pages:${slug}`,
        `page-${slug}`,
        'pages',
      ],
    })
    return await cachedFn()
  } catch {
    return await fetchPage()
  }
})
