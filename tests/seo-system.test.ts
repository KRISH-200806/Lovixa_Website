import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import robots from '../src/app/robots'
import {
  CANONICAL_SITE_URL,
  SITE_DESCRIPTION,
  buildCanonicalUrl,
  getCanonicalBaseUrl,
  toAbsoluteMediaUrl,
} from '../src/lib/seo-constants'
import {
  buildPageMetadata,
  buildProductPageMetadata,
  formatMetadataTitle,
  resolveSeoDescription,
  resolveSeoImage,
  resolveSeoTitle,
} from '../src/lib/seo-meta'
import {
  generateBlogPostingJsonLd,
  generateBreadcrumbJsonLd,
  generateCollectionPageJsonLd,
  generateOrganizationJsonLd,
  generateProductJsonLd,
  generateWebPageJsonLd,
  generateWebSiteJsonLd,
} from '../src/lib/seo/schema'

describe('SEO Constants & Canonical URL Normalization', () => {
  it('normalizes bare lovixacosmetic.com and http origins to https://www.lovixacosmetic.com', () => {
    assert.equal(getCanonicalBaseUrl('http://lovixacosmetic.com/'), CANONICAL_SITE_URL)
    assert.equal(getCanonicalBaseUrl('https://lovixacosmetic.com'), CANONICAL_SITE_URL)
    assert.equal(getCanonicalBaseUrl('https://www.lovixacosmetic.com/'), CANONICAL_SITE_URL)
  })

  it('builds consistent canonical URLs without duplicate or trailing slashes', () => {
    assert.equal(buildCanonicalUrl('/', undefined, CANONICAL_SITE_URL), 'https://www.lovixacosmetic.com')
    assert.equal(
      buildCanonicalUrl('/products/lovixa-shampoo/', undefined, CANONICAL_SITE_URL),
      'https://www.lovixacosmetic.com/products/lovixa-shampoo'
    )
    assert.equal(
      buildCanonicalUrl('/products/lovixa-shampoo', 'https://lovixacosmetic.com/products/lovixa-shampoo/', CANONICAL_SITE_URL),
      'https://www.lovixacosmetic.com/products/lovixa-shampoo'
    )
  })

  it('resolves relative and CDN media URLs to valid absolute HTTPS URLs', () => {
    assert.equal(
      toAbsoluteMediaUrl('/images/lovixa-shampoo.jpg', CANONICAL_SITE_URL),
      'https://www.lovixacosmetic.com/images/lovixa-shampoo.jpg'
    )
    assert.equal(
      toAbsoluteMediaUrl('https://media.lovixacosmetic.com/products/oil.webp', CANONICAL_SITE_URL),
      'https://media.lovixacosmetic.com/products/oil.webp'
    )
  })
})

describe('Dynamic Metadata & Fallback Resolution', () => {
  it('prevents double brand suffix when LOVIXA already exists in title', () => {
    assert.deepEqual(
      formatMetadataTitle('Rosemary & Methi Dana Shampoo – 200ml | LOVIXA Cosmetic'),
      { absolute: 'Rosemary & Methi Dana Shampoo – 200ml | LOVIXA Cosmetic' }
    )
    assert.equal(formatMetadataTitle('Rosemary Hair Oil – 100ml'), 'Rosemary Hair Oil – 100ml')
  })

  it('falls back cleanly when CMS SEO fields are empty', () => {
    assert.equal(resolveSeoTitle('', 'Fallback Product Title'), 'Fallback Product Title')
    assert.equal(resolveSeoDescription('   ', 'Fallback Description'), 'Fallback Description')
    assert.equal(resolveSeoImage(null, '/images/lovixa-og.jpg'), '/images/lovixa-og.jpg')
    assert.equal(
      resolveSeoImage({ url: 'https://media.lovixacosmetic.com/og.webp' }, '/images/lovixa-og.jpg'),
      'https://media.lovixacosmetic.com/og.webp'
    )
  })

  it('builds complete indexable metadata and respects noIndex directive', () => {
    const publicMeta = buildPageMetadata({
      title: 'Rosemary & Methi Dana Shampoo – 200ml | LOVIXA Cosmetic',
      description: 'Herbal shampoo crafted with rosemary and methi dana.',
      path: '/products/lovixa-shampoo',
      image: '/images/lovixa-shampoo.jpg',
      baseUrlOverride: CANONICAL_SITE_URL,
    })

    assert.equal(publicMeta.alternates?.canonical, 'https://www.lovixacosmetic.com/products/lovixa-shampoo')
    assert.deepEqual(publicMeta.openGraph?.url, 'https://www.lovixacosmetic.com/products/lovixa-shampoo')
    assert.equal((publicMeta.robots as { index?: boolean })?.index, true)

    const noIndexMeta = buildPageMetadata({
      title: 'Draft Preview',
      description: 'Unpublished page',
      path: '/draft-preview',
      noIndex: true,
      baseUrlOverride: CANONICAL_SITE_URL,
    })

    assert.deepEqual(noIndexMeta.robots, { index: false, follow: false })
  })
})

describe('Structured Data (JSON-LD) Integrity', () => {
  it('omits aggregateRating and review when no genuine verified reviews exist', () => {
    const schema = generateProductJsonLd({
      title: 'Rosemary & Methi Dana Shampoo – 200ml',
      description: 'Herbal shampoo with rosemary and methi dana.',
      images: ['/images/lovixa-shampoo.jpg'],
      sku: 'LVX-SHMP-200',
      price: 499,
      currency: 'INR',
      availability: 'InStock',
      ratingValue: 0,
      reviewCount: 0,
      reviews: [],
      url: '/products/lovixa-shampoo',
    })

    assert.equal(schema['@type'], 'Product')
    assert.equal(schema.sku, 'LVX-SHMP-200')
    assert.equal(schema.offers.priceCurrency, 'INR')
    assert.equal(schema.offers.price, '499.00')
    assert.equal('aggregateRating' in schema, false)
    assert.equal('review' in schema, false)
  })

  it('emits aggregateRating and Review nodes when verified approved reviews exist', () => {
    const schema = generateProductJsonLd({
      title: 'Rosemary Hair Oil – 100ml',
      description: 'Nourishing herbal hair oil.',
      images: ['/images/lovixa-hair-oil.jpg'],
      sku: 'LVX-OIL-100',
      price: 599,
      currency: 'INR',
      availability: 'InStock',
      ratingValue: 4.5,
      reviewCount: 2,
      reviews: [
        {
          authorName: 'Ananya',
          rating: 5,
          title: 'Gentle on scalp',
          comment: 'Feels lightweight and easy to wash out.',
          createdAt: '2026-02-10T10:00:00.000Z',
        },
      ],
      url: '/products/lovixa-hair-oil',
    })

    assert.equal(schema.aggregateRating?.ratingValue, '4.5')
    assert.equal(schema.aggregateRating?.reviewCount, '2')
    assert.equal(schema.review?.[0]?.author?.name, 'Ananya')
    assert.equal(schema.review?.[0]?.datePublished, '2026-02-10')
  })

  it('generates Organization, WebSite SearchAction, BreadcrumbList, CollectionPage, WebPage, and BlogPosting schemas', () => {
    const org = generateOrganizationJsonLd()
    assert.equal(org['@type'], 'Organization')
    assert.equal(org.url, CANONICAL_SITE_URL)

    const site = generateWebSiteJsonLd()
    assert.equal(site['@type'], 'WebSite')
    assert.match(site.potentialAction.target, /\?search=\{search_term_string\}$/)

    const crumbs = generateBreadcrumbJsonLd([
      { name: 'Home', item: '/' },
      { name: 'Hair Care', item: '/collections/hair-care' },
    ])
    assert.equal(crumbs.itemListElement.length, 2)
    assert.equal(crumbs.itemListElement[1].item, 'https://www.lovixacosmetic.com/collections/hair-care')

    const collection = generateCollectionPageJsonLd({
      name: 'Shampoo',
      description: 'LOVIXA herbal shampoos.',
      url: '/collections/shampoo',
      items: [{ name: 'Rosemary & Methi Dana Shampoo – 200ml', url: '/products/lovixa-shampoo' }],
    })
    assert.equal(collection['@type'], 'CollectionPage')
    assert.equal(collection.mainEntity?.itemListElement.length, 1)

    const webPage = generateWebPageJsonLd({
      name: 'About LOVIXA',
      description: 'Brand story.',
      url: '/about',
      type: 'AboutPage',
    })
    assert.equal(webPage['@type'], 'AboutPage')

    const teamPost = generateBlogPostingJsonLd({
      headline: 'How Rosemary Supports Scalp Care',
      description: 'Guide to herbal hair care.',
      url: '/blog/rosemary-scalp-care',
      datePublished: '2026-02-01T00:00:00.000Z',
      authorName: 'LOVIXA Botanical Research Team',
    })
    assert.equal(teamPost.author['@type'], 'Organization')

    const personPost = generateBlogPostingJsonLd({
      headline: 'Weekly Oiling Routine',
      description: 'How to apply herbal hair oil.',
      url: '/blog/weekly-oiling-routine',
      authorName: 'Priya Sharma',
    })
    assert.equal(personPost.author['@type'], 'Person')
  })
})

describe('Robots.txt Rules', () => {
  it('blocks private and utility routes while allowing public storefront indexing and referencing sitemap', () => {
    const result = robots()
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules]
    assert.ok(rules.length >= 2)

    for (const rule of rules) {
      assert.equal(rule.allow, '/')
      const disallow = Array.isArray(rule.disallow) ? rule.disallow : [rule.disallow]
      for (const blocked of ['/admin', '/admin/', '/api/', '/account', '/checkout', '/cart', '/login', '/register', '/wishlist', '/setup', '/seo-report']) {
        assert.ok(disallow.includes(blocked), `Expected ${blocked} to be disallowed`)
      }
      assert.ok(!disallow.includes('/products'), 'Product pages must not be blocked')
      assert.ok(!disallow.includes('/collections'), 'Collection pages must not be blocked')
    }

    assert.ok(typeof result.sitemap === 'string' && result.sitemap.endsWith('/sitemap.xml'))
  })
})

describe('Product Availability & Homepage Meta Description Regressions', () => {
  it('keeps default homepage meta description natural and within 140-160 characters', () => {
    assert.ok(
      SITE_DESCRIPTION.length >= 140 && SITE_DESCRIPTION.length <= 160,
      `Expected SITE_DESCRIPTION length in 140..160, got ${SITE_DESCRIPTION.length}`,
    )
    assert.match(SITE_DESCRIPTION, /LOVIXA/i)
    assert.match(SITE_DESCRIPTION, /Shampoo/i)
    assert.match(SITE_DESCRIPTION, /Hair Oil/i)
  })

  it('builds indexable canonical metadata for valid published products', () => {
    const meta = buildProductPageMetadata(
      {
        title: 'LOVIXA Shampoo',
        size: '200ml',
        isPublished: true,
        shortDescription: 'Botanical shampoo with Rosemary and Methi Dana.',
        images: [{ url: '/media/shampoo.png', alt: 'LOVIXA Shampoo 200ml' }],
      },
      'lovixa-shampoo',
      CANONICAL_SITE_URL,
    )

    assert.equal(meta.alternates?.canonical, 'https://www.lovixacosmetic.com/products/lovixa-shampoo')
    assert.equal((meta.robots as { index?: boolean })?.index, true)
    assert.deepEqual(meta.title, { absolute: 'LOVIXA Shampoo (200ml) | LOVIXA COSMETIC' })
  })

  it('returns Product Not Found with noindex for nonexistent or unpublished product slugs', () => {
    const nonexistent = buildProductPageMetadata(null, 'nonexistent-slug', CANONICAL_SITE_URL)
    assert.equal(nonexistent.title, 'Product Not Found')
    assert.deepEqual(nonexistent.robots, { index: false, follow: false })

    const unpublished = buildProductPageMetadata(
      {
        title: 'Draft Product',
        isPublished: false,
      },
      'draft-product',
      CANONICAL_SITE_URL,
    )
    assert.equal(unpublished.title, 'Product Not Found')
    assert.deepEqual(unpublished.robots, { index: false, follow: false })
  })
})
