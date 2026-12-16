export const CANONICAL_SITE_URL = 'https://www.lovixacosmetic.com'

function normalizeCanonicalOrigin(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (!trimmed) return null
  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`)
    const host = parsed.hostname.toLowerCase()
    if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.local')) {
      return null
    }
    if (host === 'lovixacosmetic.com') {
      parsed.hostname = 'www.lovixacosmetic.com'
    }
    parsed.protocol = 'https:'
    return `${parsed.protocol}//${parsed.host}`
  } catch {
    return null
  }
}

/**
 * Resolves the authoritative HTTPS canonical base URL without trailing slash.
 * Defaults to https://www.lovixacosmetic.com and ignores localhost/dev URLs.
 */
export function getCanonicalBaseUrl(override?: string | null): string {
  return (
    normalizeCanonicalOrigin(override) ||
    normalizeCanonicalOrigin(process.env.NEXT_PUBLIC_SITE_URL) ||
    normalizeCanonicalOrigin(process.env.NEXT_PUBLIC_SERVER_URL) ||
    CANONICAL_SITE_URL
  )
}

/**
 * Normalizes a canonical URL or site-relative path to the canonical origin,
 * preserving root without extra path and stripping trailing slashes on subpaths.
 */
export function buildCanonicalUrl(
  path: string,
  customCanonical?: string | null,
  baseUrlOverride?: string | null,
): string {
  const base = getCanonicalBaseUrl(baseUrlOverride)

  if (customCanonical && typeof customCanonical === 'string' && customCanonical.trim()) {
    const trimmed = customCanonical.trim()
    try {
      const url = trimmed.startsWith('http') ? new URL(trimmed) : new URL(trimmed.startsWith('/') ? trimmed : `/${trimmed}`, base)
      const host = url.hostname.toLowerCase()
      if (host === 'lovixacosmetic.com') {
        url.hostname = 'www.lovixacosmetic.com'
        url.protocol = 'https:'
      }
      if (host !== 'localhost' && host !== '127.0.0.1') {
        const pathname = url.pathname === '/' ? '' : url.pathname.replace(/\/+$/, '')
        return `${url.protocol}//${url.host}${pathname}${url.search}`
      }
    } catch {
      // Fall through to path-based canonical URL
    }
  }

  const normalizedPath = !path || path === '/' ? '' : `/${path.replace(/^\/+/, '').replace(/\/+$/, '')}`
  return `${base}${normalizedPath}`
}

/**
 * Ensures image and asset URLs used in Open Graph, Twitter, and JSON-LD are valid absolute URLs.
 * Leaves external Cloudflare R2 / CDN URLs intact.
 */
export function toAbsoluteMediaUrl(
  url: string | null | undefined,
  baseUrlOverride?: string | null,
): string {
  if (!url || typeof url !== 'string') return ''
  const trimmed = url.trim()
  if (!trimmed) return ''

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    try {
      const parsed = new URL(trimmed)
      if (parsed.hostname.toLowerCase() === 'lovixacosmetic.com') {
        parsed.hostname = 'www.lovixacosmetic.com'
        parsed.protocol = 'https:'
      }
      return parsed.toString()
    } catch {
      return trimmed
    }
  }

  const base = getCanonicalBaseUrl(baseUrlOverride)
  const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  return `${base}${cleanPath}`
}

export const SITE_URL = getCanonicalBaseUrl()
export const SITE_NAME = 'LOVIXA COSMETIC'
export const DEFAULT_HOME_TITLE = 'LOVIXA COSMETIC | Botanical Shampoo & Hair Oil'
export const DEFAULT_HOME_H1_HEADING = 'Ayurvedic Hair Wellness'
export const DEFAULT_HOME_H1_HIGHLIGHT = 'Crafted for Daily Scalp Care'
export const SITE_DESCRIPTION =
  'Shop LOVIXA botanical hair care essentials online in India — Rosemary & Methi Dana Shampoo (200ml), nourishing Hair Oil (100ml), and Hair Care Duo.'
export const SITE_KEYWORDS = [
  'LOVIXA',
  'LOVIXA COSMETIC',
  'herbal shampoo',
  'rosemary methi dana shampoo',
  'rosemary hair oil',
  'hair care duo',
  'ayurvedic hair care India',
  'sulfate free shampoo',
]
export const DEFAULT_OG_IMAGE_PATH = '/images/lovixa-og.jpg'
export const DEFAULT_LOGO_PATH = '/images/lovixa-logo.webp'
export const THEME_COLOR = '#2B1822'
export const BRAND_COLOR = '#6B2D5C'
