import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'

import {
  DEFAULT_CONCERN_OPTIONS,
  DEFAULT_FORMAT_OPTIONS,
  DEFAULT_HAIR_TYPE_OPTIONS,
  extractCategoryFilterFacets,
  resolveHomepageCollectionProducts,
} from '../src/lib/cms/catalog-facets'
import {
  LEGACY_PRODUCT_DATA,
  buildCategoryStep2DPatch,
  buildHomepageStep2DPatch,
  buildProductStep2DPatch,
} from '../src/lib/cms/catalog-migration'
import { validateCmsUrl } from '../src/lib/cms/validate-link'
import { Homepage } from '../src/globals/Homepage'
import { Products } from '../src/collections/Products'
import { Categories } from '../src/collections/Categories'
import type { StorefrontCategory, StorefrontProduct } from '../src/lib/cms/products'

function readWorkspaceFile(relPath: string): string {
  return readFileSync(path.resolve(process.cwd(), relPath), 'utf8')
}

describe('Step 2D Catalog, Product Detail & Homepage Migration', () => {
  describe('1. Seed / Migration Idempotency', () => {
    it('populates missing Homepage fields on pass 1 and yields empty patch on pass 2 without overwriting edits', () => {
      const existing = {
        heroTrustPillars: [],
        collectionSection: {},
        featuredProducts: [],
        promoBanner: {
          freeShippingText: 'Free Shipping Included',
        },
        realExperience: {
          reels: [{ title: 'Morning ritual', reelUrl: '' }],
        },
        community: {
          instagramProfileUrl: 'https://www.instagram.com/custom_brand',
          galleryImages: [
            { caption: 'Custom post', postUrl: 'https://www.instagram.com/p/custom123' },
            { caption: 'Needs backfill', postUrl: '' },
          ],
        },
      }

      const patch1 = buildHomepageStep2DPatch(existing, ['prod-1', 'prod-2'])
      assert.equal(Array.isArray(patch1.heroTrustPillars), true)
      assert.equal(patch1.heroTrustPillars.length, 5)
      assert.equal(patch1.collectionSection.eyebrow, 'CURATED BOTANICAL COLLECTION')
      assert.deepEqual(patch1.featuredProducts, ['prod-1', 'prod-2'])
      assert.equal(patch1.promoBanner.shippingText, 'Pan-India Express Dispatch')
      assert.equal(patch1.promoBanner.freeShippingText, 'Pan-India Express Dispatch')
      assert.equal(patch1.realExperience.viewAllText, 'VIEW ALL')
      assert.equal(patch1.realExperience.viewAllLink, '/products')
      assert.equal(
        patch1.realExperience.reels[0].reelUrl,
        'https://www.instagram.com/lovixa_cosmetic',
      )
      // Must preserve admin-edited instagramProfileUrl & postUrl[0]
      assert.equal(
        patch1.community.instagramProfileUrl,
        'https://www.instagram.com/custom_brand',
      )
      assert.equal(
        patch1.community.galleryImages[0].postUrl,
        'https://www.instagram.com/p/custom123',
      )
      assert.equal(
        patch1.community.galleryImages[1].postUrl,
        'https://www.instagram.com/custom_brand',
      )

      const merged = { ...existing, ...patch1 }
      const patch2 = buildHomepageStep2DPatch(merged, ['prod-1', 'prod-2'])
      assert.deepEqual(patch2, {})
    })

    it('never overwrites admin edits on Homepage promo shipping or featuredProducts', () => {
      const adminEdited = {
        heroTrustPillars: [{ iconType: 'leaf', title: 'Custom Trust', desc: 'Verified' }],
        collectionSection: {
          eyebrow: 'CUSTOM EYEBROW',
          heading: 'Custom Heading',
          subtitle: 'Custom Subtitle',
        },
        featuredProducts: ['only-one'],
        promoBanner: {
          shippingText: 'Same-Day Surat Dispatch',
          freeShippingText: 'Same-Day Surat Dispatch',
        },
        realExperience: {
          viewAllText: 'SEE ALL RITUALS',
          viewAllLink: '/collections/hair-care',
          reels: [{ title: 'Reel', reelUrl: 'https://www.instagram.com/reel/abc' }],
        },
        community: {
          instagramProfileUrl: 'https://www.instagram.com/lovixa_cosmetic',
          galleryImages: [{ caption: 'Post', postUrl: 'https://www.instagram.com/p/xyz' }],
        },
      }

      const patch = buildHomepageStep2DPatch(adminEdited, ['prod-1', 'prod-2', 'prod-3'])
      assert.deepEqual(patch, {})
    })

    it('populates legacy product fields idempotently without overwriting edits or inventing claims for unknown slugs', () => {
      const idMap = {
        'lovixa-shampoo': 'id-shamp',
        'lovixa-hair-oil': 'id-oil',
        'lovixa-hair-care-duo': 'id-duo',
      }

      const shampooDoc = {
        id: 'id-shamp',
        slug: 'lovixa-shampoo',
        takeaway: 'Custom Admin Takeaway',
      }
      const patch1 = buildProductStep2DPatch(shampooDoc, idMap)
      assert.equal(patch1.takeaway, undefined)
      assert.equal(patch1.bestFor, LEGACY_PRODUCT_DATA['lovixa-shampoo'].bestFor)
      assert.equal(patch1.batchResults.length, 3)
      assert.equal(patch1.formulaComparison.length, 3)
      assert.equal(patch1.formulaComparison[0].isHighlighted, true)
      assert.equal(patch1.formulaComparison[0].product, 'id-shamp')

      const merged = { ...shampooDoc, ...patch1 }
      const patch2 = buildProductStep2DPatch(merged, idMap)
      assert.deepEqual(patch2, {})

      const unknownProductPatch = buildProductStep2DPatch(
        { id: 'id-new', slug: 'brand-new-serum' },
        idMap,
      )
      assert.deepEqual(unknownProductPatch, {})
    })

    it('populates Category highlightTitle and hair-care attributes idempotently', () => {
      const hairCare = { slug: 'hair-care' }
      const patch1 = buildCategoryStep2DPatch(hairCare)
      assert.equal(patch1.highlightTitle, 'Thoughtfully Formulated Rituals')
      assert.equal(Array.isArray(patch1.attributes), true)
      assert.equal(patch1.attributes.length, 3)

      const patch2 = buildCategoryStep2DPatch({ ...hairCare, ...patch1 })
      assert.deepEqual(patch2, {})

      const otherCatPatch = buildCategoryStep2DPatch({ slug: 'shampoo' })
      assert.equal(otherCatPatch.highlightTitle, 'Thoughtfully Formulated Rituals')
      assert.equal(otherCatPatch.attributes, undefined)
    })
  })

  describe('2. Homepage featuredProducts Honored + Fallback', () => {
    const latest: StorefrontProduct[] = [
      { id: '1', title: 'Latest A', slug: 'latest-a', price: 100, rating: 0, reviewCount: 0 },
      { id: '2', title: 'Latest B', slug: 'latest-b', price: 200, rating: 0, reviewCount: 0 },
    ]
    const featured: StorefrontProduct[] = [
      { id: '9', title: 'Curated Hero Pick', slug: 'curated', price: 549, rating: 0, reviewCount: 0 },
    ]

    it('honors featuredProducts when populated', () => {
      const resolved = resolveHomepageCollectionProducts(featured, latest)
      assert.deepEqual(
        resolved.map((p) => p.slug),
        ['curated'],
      )
    })

    it('falls back to latest products when featuredProducts is empty or undefined', () => {
      assert.deepEqual(
        resolveHomepageCollectionProducts([], latest).map((p) => p.slug),
        ['latest-a', 'latest-b'],
      )
      assert.deepEqual(
        resolveHomepageCollectionProducts(undefined, latest).map((p) => p.slug),
        ['latest-a', 'latest-b'],
      )
    })

    it('verifies src/app/(store)/page.tsx uses resolveHomepageCollectionProducts and wires trustPillars/collectionSection', () => {
      const pageSrc = readWorkspaceFile('src/app/(store)/page.tsx')
      assert.equal(pageSrc.includes('resolveHomepageCollectionProducts('), true)
      assert.equal(pageSrc.includes('trustPillars={homepageData.heroTrustPillars}'), true)
      assert.equal(pageSrc.includes('section={homepageData.collectionSection}'), true)
    })
  })

  describe('3. Category Facets Extraction & Catalog Filtering', () => {
    it('builds concern, hair-type, and product-type facets from categories.attributes', () => {
      const categories: StorefrontCategory[] = [
        {
          id: 'c1',
          name: 'Hair Care',
          slug: 'hair-care',
          attributes: [
            {
              name: 'Hair Concern',
              slug: 'concern',
              options: [
                { label: 'Scalp Detox', value: 'Scalp Detox' },
                { label: 'Split End Care', value: 'Split End Care' },
              ],
            },
            {
              name: 'Hair Type',
              slug: 'hair-type',
              options: [{ label: 'Curly & Coily', value: 'Curly & Coily' }],
            },
            {
              name: 'Product Type',
              slug: 'product-type',
              options: [{ label: 'Scalp Serum', value: 'Scalp Serum' }],
            },
          ],
        },
      ]

      const facets = extractCategoryFilterFacets(categories)
      assert.deepEqual(facets.concernOptions, ['Scalp Detox', 'Split End Care'])
      assert.deepEqual(facets.hairTypeOptions, ['Curly & Coily'])
      assert.deepEqual(facets.formatOptions, ['Scalp Serum'])
    })

    it('falls back safely to defaults when categories or attributes are empty', () => {
      const facets = extractCategoryFilterFacets([])
      assert.deepEqual(facets.concernOptions, [...DEFAULT_CONCERN_OPTIONS])
      assert.deepEqual(facets.hairTypeOptions, [...DEFAULT_HAIR_TYPE_OPTIONS])
      assert.deepEqual(facets.formatOptions, [...DEFAULT_FORMAT_OPTIONS])
    })

    it('verifies ProductsCatalog.tsx and collection pages consume CMS facets and highlightTitle', () => {
      const catalogSrc = readWorkspaceFile('src/app/(store)/products/ProductsCatalog.tsx')
      assert.equal(catalogSrc.includes('extractCategoryFilterFacets(categories)'), true)
      assert.equal(catalogSrc.includes('CONCERN_OPTIONS'), false)
      assert.equal(catalogSrc.includes('HAIR_TYPE_OPTIONS'), false)

      const productsPageSrc = readWorkspaceFile('src/app/(store)/products/page.tsx')
      assert.equal(productsPageSrc.includes('categories={categories}'), true)

      const collectionPageSrc = readWorkspaceFile('src/app/(store)/collections/[slug]/page.tsx')
      assert.equal(collectionPageSrc.includes('category.highlightTitle'), true)
      assert.equal(collectionPageSrc.includes('categories={allCategories}'), true)
    })
  })

  describe('4. ProductDetailClient Empty-Field Fallback (No PRODUCT_KNOWLEDGE)', () => {
    it('removes PRODUCT_KNOWLEDGE completely and guards all optional CMS sections', () => {
      const pdpSrc = readWorkspaceFile('src/app/(store)/products/[slug]/ProductDetailClient.tsx')
      assert.equal(pdpSrc.includes('PRODUCT_KNOWLEDGE'), false)
      assert.equal(pdpSrc.includes('ProductKnowledge'), false)
      assert.equal(pdpSrc.includes('hasTakeawayCard'), true)
      assert.equal(pdpSrc.includes('displayTrustIcons.length > 0'), true)
      assert.equal(pdpSrc.includes('displayComparison.length > 0'), true)
      assert.equal(pdpSrc.includes('displayBatchResults.length > 0'), true)
      assert.equal(pdpSrc.includes('displaySize &&'), true)
    })

    it('renders PromoBanner using freeShippingText / shippingText without hardcoding over CMS', () => {
      const promoSrc = readWorkspaceFile('src/components/home/LovixaPromoBanner.tsx')
      assert.equal(
        promoSrc.includes("data?.freeShippingText || data?.shippingText || 'Pan-India Express Dispatch'"),
        true,
      )
    })
  })

  describe('5. Revalidation Hooks & Link Validation', () => {
    it('configures afterChange/afterDelete revalidation hooks on Homepage, Products, and Categories', async () => {
      assert.equal(Array.isArray(Homepage.hooks?.afterChange), true)
      assert.equal(Homepage.hooks!.afterChange!.length >= 1, true)

      assert.equal(Array.isArray(Products.hooks?.afterChange), true)
      assert.equal(Array.isArray(Products.hooks?.afterDelete), true)

      assert.equal(Array.isArray(Categories.hooks?.afterChange), true)
      assert.equal(Array.isArray(Categories.hooks?.afterDelete), true)

      const doc = { id: 'p1', slug: 'test-prod' }
      const changed = await Products.hooks!.afterChange![0]({
        doc,
        previousDoc: doc,
        req: { context: { skipVariantSync: true, skipRevalidate: false }, payload: {} } as any,
        operation: 'update',
        collection: {} as any,
        context: {},
      })
      assert.deepEqual(changed, doc)
    })

    it('rejects unsafe external or non-slash URLs with validateCmsUrl', () => {
      assert.notEqual(validateCmsUrl('http://insecure.example.com'), true)
      assert.notEqual(validateCmsUrl('//evil.com/path'), true)
      assert.notEqual(validateCmsUrl('javascript:alert(1)'), true)
      assert.equal(validateCmsUrl('https://www.instagram.com/lovixa_cosmetic'), true)
      assert.equal(validateCmsUrl('/products'), true)
    })
  })
})
