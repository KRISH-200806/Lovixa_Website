import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  CANONICAL_SITE_URL,
  DEFAULT_HOME_TITLE,
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_NAME,
} from '../src/lib/seo-constants'
import {
  generateBlogPostingJsonLd,
  generateBreadcrumbJsonLd,
  generateFaqJsonLd,
  generateOrganizationJsonLd,
  generateProductJsonLd,
  generateWebSiteJsonLd,
} from '../src/lib/seo/schema'

describe('Homepage SEO / AEO / GEO Schema & Metadata Alignment', () => {
  it('aligns DEFAULT_HOME_TITLE with Pure Botanical Hair Wellness within optimal length', () => {
    assert.ok(
      DEFAULT_HOME_TITLE.length >= 45 && DEFAULT_HOME_TITLE.length <= 60,
      `Expected DEFAULT_HOME_TITLE length in 45..60, got ${DEFAULT_HOME_TITLE.length}`,
    )
    assert.match(DEFAULT_HOME_TITLE, /Botanical Hair Wellness/i)
    assert.ok(SITE_DESCRIPTION.length >= 140 && SITE_DESCRIPTION.length <= 160)
  })

  it('connects Organization, WebSite, BreadcrumbList, BlogPosting, Product, and FAQPage schemas cleanly', () => {
    const org = generateOrganizationJsonLd({ url: CANONICAL_SITE_URL })
    assert.equal(org['@id'], `${CANONICAL_SITE_URL}/#organization`)

    const site = generateWebSiteJsonLd({ url: CANONICAL_SITE_URL })
    assert.equal(site['@id'], `${CANONICAL_SITE_URL}/#website`)
    assert.equal(site.publisher['@id'], `${CANONICAL_SITE_URL}/#organization`)

    const crumbs = generateBreadcrumbJsonLd([{ name: 'Home', item: '/' }])
    assert.equal(crumbs['@type'], 'BreadcrumbList')
    assert.equal(crumbs.itemListElement[0].item, CANONICAL_SITE_URL)

    const post = generateBlogPostingJsonLd({
      headline: DEFAULT_HOME_TITLE,
      description: SITE_DESCRIPTION,
      url: CANONICAL_SITE_URL,
      datePublished: '2026-03-15T00:00:00.000Z',
      dateModified: '2026-12-14T00:00:00.000Z',
      authorName: 'LOVIXA Botanical Formulation Team',
      articleSection: 'Ayurvedic Hair Wellness',
      keywords: SITE_KEYWORDS,
      wordCount: 1450,
    })
    assert.equal(post['@type'], 'BlogPosting')
    assert.equal(post.author['@type'], 'Organization')
    assert.equal(post.publisher['@id'], `${CANONICAL_SITE_URL}/#organization`)
    assert.equal(post.datePublished, '2026-03-15T00:00:00.000Z')
    assert.equal(post.dateModified, '2026-12-14T00:00:00.000Z')
    assert.equal(post.wordCount, 1450)

    const product = generateProductJsonLd({
      title: 'LOVIXA Rosemary & Methi Dana Shampoo – 200ml',
      description: 'Sulfate-free Ayurvedic shampoo.',
      images: ['/images/lovixa-shampoo.jpg'],
      sku: 'LVX-SHMP-200',
      price: 299,
      brandName: SITE_NAME,
      url: '/products/lovixa-shampoo',
    })
    assert.equal(product['@type'], 'Product')

    const faqs = generateFaqJsonLd([
      { question: 'Is LOVIXA Shampoo suitable for all hair types?', answer: 'Natural hair only.' },
    ])
    assert.equal(faqs['@type'], 'FAQPage')
    assert.equal(faqs.mainEntity.length, 1)
  })
})
