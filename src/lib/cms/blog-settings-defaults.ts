import { isValidCmsHref } from '@/lib/cms/validate-link'

export interface BlogCategoryTab {
  slug: string
  label: string
}

export interface BlogPostCtaConfig {
  eyebrow: string
  heading: string
  text?: string
  buttonLabel: string
  buttonLink: string
  shareHeading: string
  shareText: string
}

export interface BlogPostCtaOverride {
  enabled?: boolean | null
  eyebrow?: string | null
  heading?: string | null
  text?: string | null
  buttonLabel?: string | null
  buttonLink?: string | null
}

export interface BlogSettingsData {
  allCategoryLabel: string
  categories: BlogCategoryTab[]
  searchPlaceholder: string
  emptyStateHeading: string
  emptyStateText: string
  resetButtonLabel: string
  postCta: BlogPostCtaConfig
}

export const DEFAULT_BLOG_CATEGORIES: BlogCategoryTab[] = [
  { slug: 'hair-wellness', label: 'Hair Wellness' },
  { slug: 'rituals', label: 'Self-Care Rituals' },
  { slug: 'botanical-science', label: 'Botanical Science' },
  { slug: 'ayurvedic-care', label: 'Ayurvedic Scalp Care' },
]

export const DEFAULT_BLOG_SETTINGS: BlogSettingsData = {
  allCategoryLabel: 'All Articles',
  categories: DEFAULT_BLOG_CATEGORIES,
  searchPlaceholder: 'Search articles by topic, concern, ingredient...',
  emptyStateHeading: 'No articles found',
  emptyStateText: 'Try adjusting your search query or selecting a different category.',
  resetButtonLabel: 'Reset Filters',
  postCta: {
    eyebrow: 'LOVIXA Hair Care Essentials',
    heading: 'Explore Featured Formulations',
    text: '',
    buttonLabel: 'Shop All Products',
    buttonLink: '/products',
    shareHeading: 'Found this ritual helpful?',
    shareText: 'Share this article with family and friends who care for healthy hair.',
  },
}

function pickStr(val: unknown, fallback: string): string {
  return typeof val === 'string' && val.trim() ? val.trim() : fallback
}

export function normalizeBlogSettings(raw: Record<string, any> | null | undefined): BlogSettingsData {
  const doc = raw || {}
  const rawCats = Array.isArray(doc.categories)
    ? doc.categories
        .map((c: any) => ({
          slug: typeof c?.slug === 'string' ? c.slug.trim() : '',
          label: typeof c?.label === 'string' ? c.label.trim() : '',
        }))
        .filter((c: BlogCategoryTab) => c.slug && c.label && c.slug !== 'all')
    : []

  const cta = doc.postCta || {}
  const buttonLink =
    typeof cta.buttonLink === 'string' && isValidCmsHref(cta.buttonLink)
      ? cta.buttonLink.trim()
      : DEFAULT_BLOG_SETTINGS.postCta.buttonLink

  return {
    allCategoryLabel: pickStr(doc.allCategoryLabel, DEFAULT_BLOG_SETTINGS.allCategoryLabel),
    categories: rawCats.length > 0 ? rawCats : DEFAULT_BLOG_CATEGORIES,
    searchPlaceholder: pickStr(doc.searchPlaceholder, DEFAULT_BLOG_SETTINGS.searchPlaceholder),
    emptyStateHeading: pickStr(doc.emptyStateHeading, DEFAULT_BLOG_SETTINGS.emptyStateHeading),
    emptyStateText: pickStr(doc.emptyStateText, DEFAULT_BLOG_SETTINGS.emptyStateText),
    resetButtonLabel: pickStr(doc.resetButtonLabel, DEFAULT_BLOG_SETTINGS.resetButtonLabel),
    postCta: {
      eyebrow: pickStr(cta.eyebrow, DEFAULT_BLOG_SETTINGS.postCta.eyebrow),
      heading: pickStr(cta.heading, DEFAULT_BLOG_SETTINGS.postCta.heading),
      text: typeof cta.text === 'string' && cta.text.trim() ? cta.text.trim() : '',
      buttonLabel: pickStr(cta.buttonLabel, DEFAULT_BLOG_SETTINGS.postCta.buttonLabel),
      buttonLink,
      shareHeading: pickStr(cta.shareHeading, DEFAULT_BLOG_SETTINGS.postCta.shareHeading),
      shareText: pickStr(cta.shareText, DEFAULT_BLOG_SETTINGS.postCta.shareText),
    },
  }
}

/**
 * Resolves the effective blog post CTA card config by combining global BlogSettings defaults
 * with an optional per-post `ctaOverride`.
 */
export function resolveBlogPostCta(
  override?: BlogPostCtaOverride | null,
  globalCta?: BlogPostCtaConfig | null,
): BlogPostCtaConfig {
  const base = globalCta || DEFAULT_BLOG_SETTINGS.postCta
  if (!override || !override.enabled) {
    return base
  }

  const buttonLink =
    typeof override.buttonLink === 'string' && isValidCmsHref(override.buttonLink)
      ? override.buttonLink.trim()
      : base.buttonLink

  return {
    ...base,
    eyebrow: pickStr(override.eyebrow, base.eyebrow),
    heading: pickStr(override.heading, base.heading),
    text: typeof override.text === 'string' && override.text.trim() ? override.text.trim() : base.text,
    buttonLabel: pickStr(override.buttonLabel, base.buttonLabel),
    buttonLink,
  }
}
