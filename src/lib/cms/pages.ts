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

export interface PublicPageResolution {
  page: PageDocument | null
  isExplicitlyUnpublished: boolean
}

/**
 * Resolves a Page document alongside whether an unpublished/draft record exists for that slug.
 * - `isExplicitlyUnpublished === true` when the doc exists in DB but is drafted or `isPublished: false`
 *   (so core routes return HTTP 404 instead of falling back to hardcoded defaults).
 * - `isExplicitlyUnpublished === false` when no document exists at all in DB (safe legacy fallback).
 */
export const getPublicPageResolution = cache(async function getPublicPageResolution(
  slug: string,
  options?: { draft?: boolean },
): Promise<PublicPageResolution> {
  const targetSlugs = resolveSlugAliases(slug)
  const isDraftPreview = options?.draft === true

  const fetchResolution = async (): Promise<PublicPageResolution> => {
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

      if (result.docs && result.docs.length > 0) {
        return { page: normalizePageDoc(result.docs[0]), isExplicitlyUnpublished: false }
      }

      if (!isDraftPreview) {
        const draftCheck = await payload.find({
          collection: 'pages',
          where: { slug: { in: targetSlugs } },
          depth: 0,
          limit: 1,
          draft: true,
          select: { slug: true },
          overrideAccess: true,
        })
        if (draftCheck.docs && draftCheck.docs.length > 0) {
          return { page: null, isExplicitlyUnpublished: true }
        }
      }

      return { page: null, isExplicitlyUnpublished: false }
    } catch (error) {
      console.error(`[CMS] Error fetching page "${slug}":`, error)
      return { page: null, isExplicitlyUnpublished: false }
    }
  }

  if (isDraftPreview) {
    return await fetchResolution()
  }

  try {
    const cachedFn = unstable_cache(fetchResolution, ['cms-page-res', slug], {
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
    return await fetchResolution()
  }
})

/**
 * Fetch a Page from Payload CMS by its slug.
 * Public calls (`draft: false`, default) strictly exclude `_status: 'draft'` and `isPublished: false`.
 * Draft preview (`draft: true`) MUST only be enabled after `isVerifiedAdminDraftPreview()` confirms an admin/editor user.
 */
export const getPageBySlug = cache(async function getPageBySlug(
  slug: string,
  options?: { draft?: boolean },
): Promise<PageDocument | null> {
  const res = await getPublicPageResolution(slug, options)
  return res.page
})

/**
 * Returns slugs for custom published CMS pages (excluding reserved static/core routes)
 * for `generateStaticParams` on `/[slug]`.
 */
export const getPublishedCustomPageSlugs = cache(async function getPublishedCustomPageSlugs(): Promise<
  string[]
> {
  return unstable_cache(
    async () => {
      try {
        const { isReservedPageSlug } = await import('@/lib/cms/slug')
        const payload = await getPayloadCached()
        const result = await payload.find({
          collection: 'pages',
          where: {
            and: [{ _status: { not_equals: 'draft' } }, { isPublished: { not_equals: false } }],
          },
          depth: 0,
          limit: 500,
          draft: false,
          select: { slug: true },
          overrideAccess: true,
        })
        return (result.docs || [])
          .map((d: any) => (typeof d?.slug === 'string' ? d.slug.trim() : ''))
          .filter((s: string) => Boolean(s) && s !== 'home' && !isReservedPageSlug(s))
      } catch {
        return []
      }
    },
    ['cms-custom-page-slugs'],
    { tags: ['pages'], revalidate: 300 },
  )()
})
