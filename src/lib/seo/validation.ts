export const SEO_TITLE_MAX = 60
export const SEO_DESCRIPTION_MAX = 155

export function validateSeoTitleLength(value: unknown): true | string {
  if (typeof value !== 'string') return true
  const trimmed = value.trim()
  if (!trimmed) return true
  if (trimmed.length > SEO_TITLE_MAX) {
    return `Meta Title must be ${SEO_TITLE_MAX} characters or fewer (currently ${trimmed.length}).`
  }
  return true
}

export function validateSeoDescriptionLength(value: unknown): true | string {
  if (typeof value !== 'string') return true
  const trimmed = value.trim()
  if (!trimmed) return true
  if (trimmed.length > SEO_DESCRIPTION_MAX) {
    return `Meta Description must be ${SEO_DESCRIPTION_MAX} characters or fewer (currently ${trimmed.length}).`
  }
  return true
}

/**
 * Truncates text cleanly on a word boundary to fit within `max` characters.
 */
export function truncateOnWordBoundary(raw: string, max: number): string {
  const clean = raw.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const slice = clean.slice(0, max)
  const lastSpace = slice.lastIndexOf(' ')
  if (lastSpace >= Math.floor(max * 0.5)) {
    return slice.slice(0, lastSpace).replace(/[\s\-–—|:;,]+$/, '').trim()
  }
  return slice.trim()
}

/**
 * Builds an SEO page title that fits within 60 characters while preserving
 * brand suffix when space permits.
 */
export function fitSeoTitle(baseTitle: string, brandSuffix = 'LOVIXA COSMETIC', max = SEO_TITLE_MAX): string {
  const clean = baseTitle.replace(/\s+/g, ' ').trim()
  if (!clean) return truncateOnWordBoundary(brandSuffix, max)
  if (/\|\s*lovixa/i.test(clean)) {
    return clean.length <= max ? clean : truncateOnWordBoundary(clean, max)
  }
  const full = `${clean} | ${brandSuffix}`
  if (full.length <= max) return full
  const shortBrand = `${clean} | LOVIXA`
  if (shortBrand.length <= max) return shortBrand
  return truncateOnWordBoundary(clean, max)
}

export function fitSeoDescription(raw: string, max = SEO_DESCRIPTION_MAX): string {
  return truncateOnWordBoundary(raw, max)
}
