/**
 * URL-safe slug formatting, validation, and uniqueness helpers for CMS Pages.
 */

const URL_SAFE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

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

/** Payload field validator for `slug`. */
export function validatePageSlug(value: unknown): true | string {
  if (typeof value !== 'string' || !value.trim()) {
    return 'Slug is required.'
  }
  if (!isValidPageSlug(value)) {
    return 'Slug must be URL-safe (lowercase letters, numbers, and single hyphens only, e.g. about or privacy-policy).'
  }
  return true
}

/**
 * Given a base slug and a set/list of existing slugs, return a unique slug
 * by appending `-2`, `-3`, etc. only if the base slug collides.
 */
export function ensureUniqueSlug(
  candidate: string,
  existingSlugs: Iterable<string>,
): string {
  const normalized = formatSlug(candidate) || 'page'
  const taken = new Set(Array.from(existingSlugs, (s) => s.trim().toLowerCase()))
  if (!taken.has(normalized)) {
    return normalized
  }
  let counter = 2
  while (taken.has(`${normalized}-${counter}`)) {
    counter += 1
  }
  return `${normalized}-${counter}`
}
