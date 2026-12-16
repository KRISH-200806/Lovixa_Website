import { cache } from 'react'
import { getPayloadCached } from '@/lib/cms/get-payload-cached'
import {
  getStorefrontCategories,
  getStorefrontHomepage,
  getStorefrontProducts,
  getStorefrontSEOSettings,
  type StorefrontCategory,
  type StorefrontProduct,
} from '@/lib/cms/products'
import { SITE_DESCRIPTION, getCanonicalBaseUrl } from '@/lib/seo-constants'

export interface PublicIndexableBlogPost {
  slug: string
  title: string
  excerpt?: string | null
  publishedAt?: string | null
  updatedAt?: string | null
  canonicalUrl?: string | null
}

export interface PublicIndexablePage {
  slug: string
  title: string
  subtitle?: string | null
  updatedAt?: string | null
  canonicalUrl?: string | null
}

export interface CoreIndexableRouteMeta {
  path: string
  slugKey?: string
  label: string
  description: string
  changeFrequency: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never'
  priority: number
}

export const CORE_INDEXABLE_ROUTES: readonly CoreIndexableRouteMeta[] = [
  {
    path: '/',
    label: 'Home',
    description: SITE_DESCRIPTION,
    changeFrequency: 'daily',
    priority: 1.0,
  },
  {
    path: '/products',
    slugKey: 'products',
    label: 'All Hair Care Products',
    description: 'Shop herbal shampoo, rosemary hair oil, and complete ritual duo sets.',
    changeFrequency: 'daily',
    priority: 0.9,
  },
  {
    path: '/blog',
    slugKey: 'blog',
    label: 'Hair Wellness Journal',
    description: 'Ayurvedic hair care rituals, scalp wellness guides, and ingredient articles.',
    changeFrequency: 'daily',
    priority: 0.8,
  },
  {
    path: '/about',
    slugKey: 'about',
    label: 'Our Story & Botanical Philosophy',
    description: 'About LOVIXA COSMETIC, Ayurvedic formulation values, and Surat origins.',
    changeFrequency: 'monthly',
    priority: 0.7,
  },
  {
    path: '/contact',
    slugKey: 'contact',
    label: 'Contact Us',
    description: 'Customer concierge, email, WhatsApp support, and Surat studio address.',
    changeFrequency: 'monthly',
    priority: 0.6,
  },
  {
    path: '/faq',
    slugKey: 'faq',
    label: 'Frequently Asked Questions',
    description: 'Answers about ingredients, untreated vs keratin hair, orders, and delivery.',
    changeFrequency: 'weekly',
    priority: 0.6,
  },
  {
    path: '/shipping-policy',
    slugKey: 'shipping-policy',
    label: 'Shipping Policy',
    description: 'Pan-India dispatch timelines, carrier tracking, and shipping guidelines.',
    changeFrequency: 'monthly',
    priority: 0.4,
  },
  {
    path: '/return-refund-policy',
    slugKey: 'return-refund-policy',
    label: 'Return & Replacement Policy',
    description: 'Transit damage replacement and return eligibility guidelines.',
    changeFrequency: 'monthly',
    priority: 0.4,
  },
  {
    path: '/privacy-policy',
    slugKey: 'privacy-policy',
    label: 'Privacy Policy',
    description: 'Customer data collection, privacy, and security practices.',
    changeFrequency: 'monthly',
    priority: 0.3,
  },
  {
    path: '/terms-conditions',
    slugKey: 'terms-conditions',
    label: 'Terms & Conditions',
    description: 'Website terms of service and purchasing conditions.',
    changeFrequency: 'monthly',
    priority: 0.3,
  },
] as const

export interface PublicIndexableInventory {
  baseUrl: string
  homeDescription: string
  homepageUpdatedAt?: Date
  products: StorefrontProduct[]
  categories: StorefrontCategory[]
  blogPosts: PublicIndexableBlogPost[]
  customPages: PublicIndexablePage[]
  pageUpdatedAtMap: Map<string, Date>
  noIndexPageSlugs: Set<string>
  unpublishedCorePageSlugs: Set<string>
  noIndexProductSlugs: Set<string>
}

export const EXCLUDED_PAGE_SLUGS = new Set([
  '',
  'home',
  'about',
  'our-story',
  'contact',
  'faq',
  'shipping-policy',
  'return-refund-policy',
  'refund-policy',
  'privacy-policy',
  'terms-conditions',
  'terms',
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
  'setup',
  'seo-report',
])

export interface FilterableInventoryDoc {
  slug?: string | null
  title?: string | null
  status?: string | null
  _status?: string | null
  isPublished?: boolean | null
  seo?: { noIndex?: boolean | null; canonicalUrl?: string | null } | null
}

/** Pure helper shared in tests: checks if a blog post doc is published & indexable. */
export function isIndexableBlogPost(doc: FilterableInventoryDoc): boolean {
  return Boolean(
    doc?.slug &&
      doc.status === 'published' &&
      doc.isPublished === true &&
      !doc.seo?.noIndex,
  )
}

/** Pure helper shared in tests: checks if a custom page doc is published & indexable. */
export function isIndexableCustomPage(doc: FilterableInventoryDoc): boolean {
  const slug = typeof doc?.slug === 'string' ? doc.slug.replace(/^\/+/, '').trim() : ''
  if (!slug || EXCLUDED_PAGE_SLUGS.has(slug)) return false
  return Boolean(doc._status !== 'draft' && doc.isPublished !== false && !doc.seo?.noIndex)
}

/** Pure helper shared in tests: checks if a product doc is published & indexable. */
export function isIndexableProduct(doc: FilterableInventoryDoc): boolean {
  return Boolean(doc?.slug && doc.isPublished === true && !doc.seo?.noIndex)
}

/**
 * Single source of truth used by BOTH `/sitemap.xml` and `/llms.txt` so published,
 * indexable URLs cannot drift between them.
 */
export const getPublicIndexableInventory = cache(async (): Promise<PublicIndexableInventory> => {
  const [seo, homepage, rawProducts, rawCategories] = await Promise.all([
    getStorefrontSEOSettings(),
    getStorefrontHomepage(),
    getStorefrontProducts({ limit: 500 }),
    getStorefrontCategories(),
  ])

  const baseUrl = getCanonicalBaseUrl(seo.canonicalBaseUrl)
  const homeDescription = homepage?.heroSlides?.[0]?.subheading || SITE_DESCRIPTION
  const pageUpdatedAtMap = new Map<string, Date>()
  const noIndexPageSlugs = new Set<string>()
  const unpublishedCorePageSlugs = new Set<string>()
  const noIndexProductSlugs = new Set<string>()
  const blogPosts: PublicIndexableBlogPost[] = []
  const customPages: PublicIndexablePage[] = []
  let homepageUpdatedAt: Date | undefined

  try {
    const payload = await getPayloadCached()

    const [blogsResult, pagesResult, allPagesStatusResult, productsSeoResult, homepageGlobal] = await Promise.all([
      payload
        .find({
          collection: 'blog-posts',
          where: {
            and: [{ status: { equals: 'published' } }, { isPublished: { equals: true } }],
          },
          depth: 0,
          limit: 500,
          overrideAccess: true,
        })
        .catch(() => ({ docs: [] as any[] })),
      payload
        .find({
          collection: 'pages',
          where: {
            and: [{ _status: { not_equals: 'draft' } }, { isPublished: { not_equals: false } }],
          },
          depth: 0,
          limit: 500,
          draft: false,
          overrideAccess: true,
        })
        .catch(() => ({ docs: [] as any[] })),
      payload
        .find({
          collection: 'pages',
          depth: 0,
          limit: 500,
          draft: true,
          select: { slug: true, _status: true, isPublished: true },
          overrideAccess: true,
        })
        .catch(() => ({ docs: [] as any[] })),
      payload
        .find({
          collection: 'products',
          where: { isPublished: { equals: true } },
          depth: 0,
          limit: 500,
          select: { slug: true, seo: true, updatedAt: true, isPublished: true },
          overrideAccess: true,
        })
        .catch(() => ({ docs: [] as any[] })),
      payload
        .findGlobal({
          slug: 'homepage',
          depth: 0,
          overrideAccess: true,
        })
        .catch(() => null),
    ])

    for (const st of allPagesStatusResult.docs || []) {
      const slug = typeof st?.slug === 'string' ? st.slug.replace(/^\/+/, '').trim() : ''
      if (slug && (st._status === 'draft' || st.isPublished === false)) {
        unpublishedCorePageSlugs.add(slug)
      }
    }

    const hpDoc = homepageGlobal as { updatedAt?: string | null } | null
    if (hpDoc?.updatedAt) {
      homepageUpdatedAt = new Date(hpDoc.updatedAt)
    }

    for (const prod of productsSeoResult.docs || []) {
      if (prod?.seo?.noIndex && prod?.slug) {
        noIndexProductSlugs.add(String(prod.slug))
      }
    }

    for (const doc of blogsResult.docs || []) {
      if (!isIndexableBlogPost(doc)) continue
      blogPosts.push({
        slug: String(doc.slug),
        title: typeof doc.title === 'string' && doc.title.trim() ? doc.title.trim() : String(doc.slug),
        excerpt: doc.excerpt || null,
        publishedAt: doc.publishedAt || null,
        updatedAt: doc.updatedAt || null,
        canonicalUrl: doc.seo?.canonicalUrl || null,
      })
    }

    for (const p of pagesResult.docs || []) {
      if (!p?.slug) continue
      const slug = String(p.slug).replace(/^\/+/, '').trim()
      if (unpublishedCorePageSlugs.has(slug)) continue
      if (p.seo?.noIndex) {
        noIndexPageSlugs.add(slug)
      }
      if (p.updatedAt) {
        pageUpdatedAtMap.set(slug, new Date(p.updatedAt))
      }
      if (isIndexableCustomPage(p)) {
        customPages.push({
          slug,
          title: typeof p.title === 'string' && p.title.trim() ? p.title.trim() : slug,
          subtitle: p.subtitle || null,
          updatedAt: p.updatedAt || null,
          canonicalUrl: p.seo?.canonicalUrl || null,
        })
      }
    }
  } catch (err) {
    console.warn('[public-index] Failed to fetch CMS inventory:', err)
  }

  const products = rawProducts.filter(
    (p) => p.slug && p.isPublished !== false && !noIndexProductSlugs.has(p.slug),
  )
  const categories = rawCategories.filter((c) => c.slug && !c.seo?.noIndex)

  return {
    baseUrl,
    homeDescription,
    homepageUpdatedAt,
    products,
    categories,
    blogPosts,
    customPages,
    pageUpdatedAtMap,
    noIndexPageSlugs,
    unpublishedCorePageSlugs,
    noIndexProductSlugs,
  }
})
