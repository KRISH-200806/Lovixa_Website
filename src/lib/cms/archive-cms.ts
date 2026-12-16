import type { PageBlockData, PageDocument } from '@/lib/cms/pages-utils'
import { DEFAULT_BLOG_CATEGORIES, DEFAULT_BLOG_SETTINGS } from '@/lib/cms/blog-settings-defaults'
import { DEFAULT_UI_COPY } from '@/lib/cms/ui-copy-defaults'

export interface ArchivePageDefaults {
  slug: 'products' | 'blog'
  pageTitle: string
  banner: {
    badge: string
    title: string
    highlightTitle: string
    subtitle: string
    imageSrc: string
    imageAlt: string
    breadcrumbs: Array<{ label: string; href?: string }>
  }
  seo: {
    title: string
    description: string
    keywords: string[]
    image: string
    imageAlt: string
    canonicalUrl?: string
    noIndex: boolean
  }
}

export const PRODUCTS_ARCHIVE_DEFAULTS: ArchivePageDefaults = {
  slug: 'products',
  pageTitle: 'Herbal Hair Care Collection',
  banner: {
    badge: 'BOTANICAL HAIR CARE',
    title: 'Mindfully Formulated Hair Care,',
    highlightTitle: 'Pure Ayurvedic Science for Radiant, Resilient Strands',
    subtitle:
      'Thoughtfully crafted with time-tested botanical oils and clarifying plant extracts for soft, resilient, naturally buoyant hair.',
    imageSrc: '/images/lovixa-hero-banner-model.jpg',
    imageAlt: 'LOVIXA Herbal Shampoo and Hair Oil Collection',
    breadcrumbs: [{ label: 'Collections', href: '/products' }, { label: 'Hair Care' }],
  },
  seo: {
    title: 'Herbal Hair Care Collection | LOVIXA COSMETIC',
    description:
      'Shop LOVIXA Rosemary & Methi Dana Shampoo (200ml), Rosemary Hair Oil (100ml), and Hair Care Duo online in India. Gentle herbal formulations for everyday hair care.',
    keywords: [
      'LOVIXA hair care collection',
      'herbal shampoo India',
      'rosemary methi dana shampoo',
      'rosemary hair oil',
      'hair care duo',
    ],
    image: '/images/lovixa-hero-banner-model.jpg',
    imageAlt: 'LOVIXA COSMETIC Herbal Hair Care Collection',
    noIndex: false,
  },
}

export const BLOG_ARCHIVE_DEFAULTS: ArchivePageDefaults = {
  slug: 'blog',
  pageTitle: 'Hair Wellness Journal & Botanical Care Guides',
  banner: {
    badge: 'BOTANICAL WISDOM & RITUALS',
    title: 'The Hair Care Journal,',
    highlightTitle: 'Holistic Scalp & Strand Wellness',
    subtitle:
      'Discover expert Ayurvedic insights, rosemary oil rituals, gentle formulation science, and practical guides for healthier, radiant hair.',
    imageSrc: '/images/lovixa-panoramic-hero.jpg',
    imageAlt: 'LOVIXA Hair Care Journal',
    breadcrumbs: [{ label: 'Hair Wellness Journal' }],
  },
  seo: {
    title: 'Hair Wellness Journal & Botanical Care Guides | LOVIXA COSMETIC',
    description:
      'Explore Ayurvedic hair care rituals, Rosemary & Methi Dana care tips, scalp wellness guides, and gentle botanical routines from LOVIXA COSMETIC.',
    keywords: [
      'LOVIXA hair wellness journal',
      'rosemary hair oil guide',
      'herbal hair care tips',
      'scalp care routines India',
    ],
    image: '/images/lovixa-og.jpg',
    imageAlt: 'LOVIXA Hair Wellness Journal',
    noIndex: false,
  },
}

export const ARCHIVE_PAGE_DEFAULTS_MAP: Record<'products' | 'blog', ArchivePageDefaults> = {
  products: PRODUCTS_ARCHIVE_DEFAULTS,
  blog: BLOG_ARCHIVE_DEFAULTS,
}

function mediaUrl(val: unknown): string | undefined {
  if (val && typeof val === 'object' && typeof (val as { url?: unknown }).url === 'string') {
    const u = ((val as { url: string }).url || '').trim()
    return u || undefined
  }
  if (typeof val === 'string' && val.trim()) {
    return val.trim()
  }
  return undefined
}

function nonEmpty(val: unknown): string | undefined {
  return typeof val === 'string' && val.trim().length > 0 ? val.trim() : undefined
}

/**
 * Resolves `PageHeaderBanner` props and `generateMetadata` inputs for `/products` and `/blog`
 * from their `pages` collection entry (supporting either `layout` `heroBanner` block or legacy
 * top-level fields) with verbatim fallbacks when missing or partial.
 */
export function resolveArchivePageData(
  page: PageDocument | null | undefined,
  defaults: ArchivePageDefaults,
): ArchivePageDefaults {
  if (!page) return defaults

  const heroBlock = Array.isArray(page.layout)
    ? (page.layout.find((b) => b?.blockType === 'heroBanner') as PageBlockData | undefined)
    : undefined

  const bannerImage =
    mediaUrl(heroBlock?.image) ||
    nonEmpty(heroBlock?.imageUrl) ||
    mediaUrl(page.headerImage) ||
    nonEmpty(page.headerImageUrl) ||
    defaults.banner.imageSrc

  const seoImage =
    mediaUrl(page.seo?.ogImage) ||
    mediaUrl(heroBlock?.image) ||
    nonEmpty(heroBlock?.imageUrl) ||
    mediaUrl(page.headerImage) ||
    nonEmpty(page.headerImageUrl) ||
    defaults.seo.image

  const seoKeywords =
    nonEmpty(page.seo?.focusKeywords)
      ?.split(',')
      .map((s) => s.trim())
      .filter(Boolean) || defaults.seo.keywords

  return {
    slug: defaults.slug,
    pageTitle: nonEmpty(page.title) || defaults.pageTitle,
    banner: {
      badge: nonEmpty(heroBlock?.badge) || nonEmpty(page.badge) || defaults.banner.badge,
      title: nonEmpty(heroBlock?.title) || nonEmpty(page.title) || defaults.banner.title,
      highlightTitle:
        nonEmpty(heroBlock?.highlightTitle) ||
        nonEmpty(page.highlightTitle) ||
        defaults.banner.highlightTitle,
      subtitle:
        nonEmpty(heroBlock?.subtitle) || nonEmpty(page.subtitle) || defaults.banner.subtitle,
      imageSrc: bannerImage,
      imageAlt: nonEmpty(heroBlock?.imageAlt) || defaults.banner.imageAlt,
      breadcrumbs: defaults.banner.breadcrumbs,
    },
    seo: {
      title: nonEmpty(page.seo?.metaTitle) || defaults.seo.title,
      description: nonEmpty(page.seo?.metaDescription) || defaults.seo.description,
      keywords: seoKeywords,
      image: seoImage,
      imageAlt: nonEmpty(page.seo?.metaTitle) || defaults.seo.imageAlt,
      canonicalUrl: nonEmpty(page.seo?.canonicalUrl),
      noIndex: page.seo?.noIndex !== undefined ? Boolean(page.seo.noIndex) : defaults.seo.noIndex,
    },
  }
}

export function buildArchivePageHeroBlock(defaults: ArchivePageDefaults): PageBlockData {
  return {
    blockType: 'heroBanner',
    anchorId: `${defaults.slug}-banner`,
    badge: defaults.banner.badge,
    title: defaults.banner.title,
    highlightTitle: defaults.banner.highlightTitle,
    subtitle: defaults.banner.subtitle,
    imageUrl: defaults.banner.imageSrc,
    imageAlt: defaults.banner.imageAlt,
    breadcrumbs: defaults.banner.breadcrumbs.map((b) => ({ label: b.label, href: b.href })),
  }
}

/**
 * Builds an idempotent create payload or fill-empty-only update patch for an archive `pages` doc
 * (`products` or `blog`). Never overwrites existing layout blocks or non-empty fields.
 */
export function buildArchivePageMigrationData(
  existingDoc: Record<string, any> | null | undefined,
  defaults: ArchivePageDefaults,
): { action: 'create' | 'update' | 'skip'; data: Record<string, any> } {
  const fullSeed = {
    title: defaults.pageTitle,
    slug: defaults.slug,
    isPublished: true,
    _status: 'published',
    badge: defaults.banner.badge,
    highlightTitle: defaults.banner.highlightTitle,
    subtitle: defaults.banner.subtitle,
    headerImageUrl: defaults.banner.imageSrc,
    layout: [buildArchivePageHeroBlock(defaults)],
    seo: {
      metaTitle: defaults.seo.title,
      metaDescription: defaults.seo.description,
      focusKeywords: defaults.seo.keywords.join(', '),
      noIndex: defaults.seo.noIndex,
    },
  }

  if (!existingDoc) {
    return { action: 'create', data: fullSeed }
  }

  const patch: Record<string, any> = {}

  if (!nonEmpty(existingDoc.title)) patch.title = defaults.pageTitle
  if (existingDoc.isPublished === undefined || existingDoc.isPublished === null) {
    patch.isPublished = true
  }
  if (!nonEmpty(existingDoc.badge)) patch.badge = defaults.banner.badge
  if (!nonEmpty(existingDoc.highlightTitle)) patch.highlightTitle = defaults.banner.highlightTitle
  if (!nonEmpty(existingDoc.subtitle)) patch.subtitle = defaults.banner.subtitle
  if (!nonEmpty(existingDoc.headerImageUrl) && !existingDoc.headerImage) {
    patch.headerImageUrl = defaults.banner.imageSrc
  }
  if (!Array.isArray(existingDoc.layout) || existingDoc.layout.length === 0) {
    patch.layout = [buildArchivePageHeroBlock(defaults)]
  }

  const existingSeo = existingDoc.seo || {}
  const seoPatch: Record<string, any> = {}
  if (!nonEmpty(existingSeo.metaTitle)) seoPatch.metaTitle = defaults.seo.title
  if (!nonEmpty(existingSeo.metaDescription)) seoPatch.metaDescription = defaults.seo.description
  if (!nonEmpty(existingSeo.focusKeywords)) {
    seoPatch.focusKeywords = defaults.seo.keywords.join(', ')
  }
  if (existingSeo.noIndex === undefined || existingSeo.noIndex === null) {
    seoPatch.noIndex = defaults.seo.noIndex
  }
  if (Object.keys(seoPatch).length > 0) {
    patch.seo = { ...existingSeo, ...seoPatch }
  }

  if (Object.keys(patch).length === 0) {
    return { action: 'skip', data: {} }
  }

  return { action: 'update', data: patch }
}

/** Idempotent fill-empty-only patch builder for `blog-settings` global. */
export function buildBlogSettingsStep2EPatch(
  existingDoc: Record<string, any> | null | undefined,
): Record<string, any> {
  const doc = existingDoc || {}
  const patch: Record<string, any> = {}

  if (!nonEmpty(doc.allCategoryLabel)) patch.allCategoryLabel = DEFAULT_BLOG_SETTINGS.allCategoryLabel
  if (!Array.isArray(doc.categories) || doc.categories.length === 0) {
    patch.categories = DEFAULT_BLOG_CATEGORIES.map((c) => ({ ...c }))
  }
  if (!nonEmpty(doc.searchPlaceholder)) {
    patch.searchPlaceholder = DEFAULT_BLOG_SETTINGS.searchPlaceholder
  }
  if (!nonEmpty(doc.emptyStateHeading)) {
    patch.emptyStateHeading = DEFAULT_BLOG_SETTINGS.emptyStateHeading
  }
  if (!nonEmpty(doc.emptyStateText)) patch.emptyStateText = DEFAULT_BLOG_SETTINGS.emptyStateText
  if (!nonEmpty(doc.resetButtonLabel)) {
    patch.resetButtonLabel = DEFAULT_BLOG_SETTINGS.resetButtonLabel
  }

  const cta = doc.postCta || {}
  const ctaPatch: Record<string, any> = {}
  if (!nonEmpty(cta.eyebrow)) ctaPatch.eyebrow = DEFAULT_BLOG_SETTINGS.postCta.eyebrow
  if (!nonEmpty(cta.heading)) ctaPatch.heading = DEFAULT_BLOG_SETTINGS.postCta.heading
  if (!nonEmpty(cta.buttonLabel)) ctaPatch.buttonLabel = DEFAULT_BLOG_SETTINGS.postCta.buttonLabel
  if (!nonEmpty(cta.buttonLink)) ctaPatch.buttonLink = DEFAULT_BLOG_SETTINGS.postCta.buttonLink
  if (!nonEmpty(cta.shareHeading)) ctaPatch.shareHeading = DEFAULT_BLOG_SETTINGS.postCta.shareHeading
  if (!nonEmpty(cta.shareText)) ctaPatch.shareText = DEFAULT_BLOG_SETTINGS.postCta.shareText
  if (Object.keys(ctaPatch).length > 0) {
    patch.postCta = { ...cta, ...ctaPatch }
  }

  return patch
}

function patchGroupDefaults(
  existingGroup: Record<string, any> | undefined,
  defaults: Record<string, string>,
): Record<string, any> | null {
  const src = existingGroup || {}
  const delta: Record<string, any> = {}
  for (const [k, v] of Object.entries(defaults)) {
    if (!nonEmpty(src[k])) delta[k] = v
  }
  if (Object.keys(delta).length === 0) return null
  return { ...src, ...delta }
}

/** Idempotent fill-empty-only patch builder for `ui-copy` global. */
export function buildUiCopyStep2EPatch(
  existingDoc: Record<string, any> | null | undefined,
): Record<string, any> {
  const doc = existingDoc || {}
  const patch: Record<string, any> = {}

  for (const section of [
    'cart',
    'cartDrawer',
    'wishlist',
    'login',
    'register',
    'account',
  ] as const) {
    const groupPatch = patchGroupDefaults(doc[section], DEFAULT_UI_COPY[section])
    if (groupPatch) patch[section] = groupPatch
  }

  return patch
}
