/**
 * URL-safe slug formatting, reserved-route protection, and uniqueness helpers for CMS Pages.
 */

const URL_SAFE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Route prefixes & static App Router segments that NO CMS Page document may ever claim. */
export const HARD_RESERVED_ROUTE_SLUGS = [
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
  'api',
  'media',
  'images',
  'seo-report',
  'our-story',
  'refund-policy',
  'terms',
] as const

/** Existing core CMS page slugs with dedicated App Router routes (cannot be claimed by new pages). */
export const CORE_CMS_PAGE_SLUGS = [
  'about',
  'contact',
  'faq',
  'privacy-policy',
  'shipping-policy',
  'return-refund-policy',
  'terms-conditions',
] as const

export const RESERVED_PAGE_SLUGS = [
  ...HARD_RESERVED_ROUTE_SLUGS,
  ...CORE_CMS_PAGE_SLUGS,
] as const

const HARD_RESERVED_SET = new Set<string>(HARD_RESERVED_ROUTE_SLUGS)
const ALL_RESERVED_SET = new Set<string>(RESERVED_PAGE_SLUGS)

/** True if `slug` is in the reserved set (hard route conflicts or core page slugs). */
export function isReservedPageSlug(slug: string): boolean {
  return ALL_RESERVED_SET.has(slug.trim().toLowerCase())
}

/** Convert arbitrary text (e.g. a Page title) into a URL-safe lowercase hyphenated slug. */
export function formatSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Check if a string is a valid URL-safe single-segment slug. */
export function isValidPageSlug(value: unknown): boolean {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  return trimmed.length > 0 && trimmed.length <= 120 && URL_SAFE_SLUG_RE.test(trimmed)
}

export interface SlugValidationContext {
  id?: string | number
  operation?: 'create' | 'update' | string
  previousValue?: unknown
  existingDocSlug?: string | null
}

/**
 * Payload field & standalone validator for `slug`.
 * Rejects reserved slugs (`about`, `contact`, `faq`, `products`, `blog`, `cart`, `checkout`,
 * `account`, `login`, `register`, `admin`, `api`, etc.) while letting existing core page documents
 * keep their own unchanged slug on update.
 */
export function validatePageSlug(
  value: unknown,
  context?: SlugValidationContext,
): true | string {
  if (typeof value !== 'string' || !value.trim()) {
    return 'Slug is required.'
  }
  const trimmed = value.trim()
  if (!isValidPageSlug(trimmed)) {
    return 'Slug must be URL-safe (lowercase letters, numbers, and single hyphens only, e.g. botanical-guide).'
  }

  if (HARD_RESERVED_SET.has(trimmed)) {
    return `Slug "${trimmed}" is reserved for a built-in application route.`
  }

  if (ALL_RESERVED_SET.has(trimmed)) {
    const isExistingCoreDocUnchanged =
      Boolean(context?.id) &&
      context?.operation !== 'create' &&
      (context?.existingDocSlug === trimmed || context?.previousValue === trimmed)

    if (!isExistingCoreDocUnchanged) {
      return `Slug "${trimmed}" is reserved for a core page route.`
    }
  }

  return true
}

/**
 * Given a base slug and a set/list of existing slugs, return a unique non-reserved slug
 * by appending `-2`, `-3`, etc. if the base slug collides or is reserved.
 */
export function ensureUniqueSlug(
  candidate: string,
  existingSlugs: Iterable<string>,
): string {
  const normalized = formatSlug(candidate) || 'page'
  const taken = new Set(Array.from(existingSlugs, (s) => s.trim().toLowerCase()))
  if (!taken.has(normalized) && !ALL_RESERVED_SET.has(normalized)) {
    return normalized
  }
  let counter = 2
  while (taken.has(`${normalized}-${counter}`) || ALL_RESERVED_SET.has(`${normalized}-${counter}`)) {
    counter += 1
  }
  return `${normalized}-${counter}`
}
