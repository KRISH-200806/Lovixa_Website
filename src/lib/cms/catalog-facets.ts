import type { StorefrontCategory, StorefrontProduct } from '@/lib/cms/products'

export const DEFAULT_CONCERN_OPTIONS = [
  'Hair Fall Control',
  'Dandruff & Flake Relief',
  'Dry & Frizzy Hair',
  'Daily Gentle Cleansing',
  'Root Nourishment',
] as const

export const DEFAULT_HAIR_TYPE_OPTIONS = [
  'All Hair Types',
  'Dry & Damaged Hair',
  'Thinning & Weak Roots',
  'Color & Chemically Treated',
] as const

export const DEFAULT_FORMAT_OPTIONS = [
  'Botanical Shampoo',
  'Nourishing Hair Oil',
  'Hair Care Combo Set',
] as const

export interface CatalogFacets {
  concernOptions: string[]
  hairTypeOptions: string[]
  formatOptions: string[]
}

function collectAttributeOptions(
  categories: StorefrontCategory[],
  targetSlugs: string[],
  nameMatch: (name: string) => boolean,
): string[] {
  const seen = new Set<string>()
  const collected: string[] = []

  for (const cat of categories) {
    if (!Array.isArray(cat.attributes)) continue
    for (const attr of cat.attributes) {
      const slug = (attr?.slug || '').trim().toLowerCase()
      const name = (attr?.name || '').trim().toLowerCase()
      if (!targetSlugs.includes(slug) && !nameMatch(name)) continue
      if (!Array.isArray(attr.options)) continue
      for (const opt of attr.options) {
        const label = (opt?.label || opt?.value || '').trim()
        if (label && !seen.has(label)) {
          seen.add(label)
          collected.push(label)
        }
      }
    }
  }

  return collected
}

/**
 * Extracts filter facets (`concern`, `hair-type`, `product-type`) from `categories.attributes`
 * with safe fallbacks when CMS categories have not yet defined attribute options.
 */
export function extractCategoryFilterFacets(
  categories?: StorefrontCategory[] | null,
): CatalogFacets {
  const list = Array.isArray(categories) ? categories : []

  const cmsConcerns = collectAttributeOptions(
    list,
    ['concern', 'hair-concern', 'concerns'],
    (n) => n.includes('concern'),
  )
  const cmsHairTypes = collectAttributeOptions(
    list,
    ['hair-type', 'hair_type', 'hairtype'],
    (n) => n.includes('hair type'),
  )
  const cmsFormats = collectAttributeOptions(
    list,
    ['product-type', 'format', 'product_type'],
    (n) => n.includes('product type') || n.includes('format'),
  )

  return {
    concernOptions: cmsConcerns.length > 0 ? cmsConcerns : [...DEFAULT_CONCERN_OPTIONS],
    hairTypeOptions: cmsHairTypes.length > 0 ? cmsHairTypes : [...DEFAULT_HAIR_TYPE_OPTIONS],
    formatOptions: cmsFormats.length > 0 ? cmsFormats : [...DEFAULT_FORMAT_OPTIONS],
  }
}

/**
 * Honors `homepage.featuredProducts` when populated, falling back to latest published
 * catalog products only when `featuredProducts` is empty.
 */
export function resolveHomepageCollectionProducts(
  featuredProducts?: StorefrontProduct[] | null,
  fallbackProducts?: StorefrontProduct[] | null,
): StorefrontProduct[] {
  if (Array.isArray(featuredProducts) && featuredProducts.length > 0) {
    return featuredProducts
  }
  return Array.isArray(fallbackProducts) ? fallbackProducts : []
}
