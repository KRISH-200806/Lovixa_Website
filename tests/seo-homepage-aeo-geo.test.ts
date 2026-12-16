import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  CANONICAL_SITE_URL,
  DEFAULT_HOME_H1_HEADING,
  DEFAULT_HOME_H1_HIGHLIGHT,
  DEFAULT_HOME_TITLE,
  DEFAULT_LOGO_PATH,
  SITE_DESCRIPTION,
  SITE_NAME,
} from '../src/lib/seo-constants'
import {
  generateBreadcrumbJsonLd,
  generateFaqJsonLd,
  generateOrganizationJsonLd,
  generateProductJsonLd,
  generateWebPageJsonLd,
  generateWebSiteJsonLd,
} from '../src/lib/seo/schema'

describe('Homepage SEO / AEO / GEO Schema & Metadata Alignment', () => {
  it('aligns DEFAULT_HOME_TITLE with Option A within <= 60 chars and distinct from H1', () => {
    assert.ok(
      DEFAULT_HOME_TITLE.length >= 30 && DEFAULT_HOME_TITLE.length <= 60,
      `Expected DEFAULT_HOME_TITLE length in 30..60, got ${DEFAULT_HOME_TITLE.length}`,
    )
    assert.equal(DEFAULT_HOME_TITLE, 'LOVIXA COSMETIC | Botanical Shampoo & Hair Oil')
    assert.notEqual(
      DEFAULT_HOME_TITLE.toLowerCase(),
      `${DEFAULT_HOME_H1_HEADING} ${DEFAULT_HOME_H1_HIGHLIGHT}`.toLowerCase(),
    )
    assert.ok(SITE_DESCRIPTION.length >= 120 && SITE_DESCRIPTION.length <= 155)
  })

  it('connects Organization, WebSite, WebPage, BreadcrumbList, Product, and FAQPage schemas cleanly without BlogPosting', () => {
    const org = generateOrganizationJsonLd({ url: CANONICAL_SITE_URL })
    assert.equal(org['@id'], `${CANONICAL_SITE_URL}/#organization`)
    assert.equal(org.logo, `${CANONICAL_SITE_URL}${DEFAULT_LOGO_PATH}`)

    const site = generateWebSiteJsonLd({ url: CANONICAL_SITE_URL })
    assert.equal(site['@id'], `${CANONICAL_SITE_URL}/#website`)
    assert.equal(site.publisher['@id'], `${CANONICAL_SITE_URL}/#organization`)

    const webPage = generateWebPageJsonLd({
      name: DEFAULT_HOME_TITLE,
      description: SITE_DESCRIPTION,
      url: CANONICAL_SITE_URL,
      dateModified: '2026-12-16T00:00:00.000Z',
    })
    assert.equal(webPage['@type'], 'WebPage')
    assert.equal(webPage.dateModified, '2026-12-16T00:00:00.000Z')
    assert.equal(webPage.isPartOf['@id'], `${CANONICAL_SITE_URL}/#website`)

    const crumbs = generateBreadcrumbJsonLd([{ name: 'Home', item: '/' }])
    assert.equal(crumbs['@type'], 'BreadcrumbList')
    assert.equal(crumbs.itemListElement[0].item, CANONICAL_SITE_URL)

    const product = generateProductJsonLd({
      title: 'LOVIXA Rosemary & Methi Dana Shampoo – 200ml',
      description: 'Sulfate-free clarifying botanical shampoo.',
      images: ['/images/lovixa-shampoo.jpg'],
      sku: 'LVX-SHMP-200',
      price: 399,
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
