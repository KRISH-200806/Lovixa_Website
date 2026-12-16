import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'

import {
  buildCollectionRoutePath,
  isDocPublishedForRedirect,
  planSlugChangeRedirectOps,
  syncSlugChangeRedirect,
} from '../src/lib/cms/slug-redirects'
import { normalizeStorefrontPathname } from '../src/middleware'
import config from '../src/payload.config'

function readWorkspaceFile(relPath: string): string {
  return readFileSync(path.resolve(process.cwd(), relPath), 'utf8')
}

describe('Phase 3B Redirects & URL Normalization Policy', () => {
  describe('1. Slug-Change Redirect Planning & Chain Collapse', () => {
    it('creates redirect when first changed (A -> B)', () => {
      const plan = planSlugChangeRedirectOps({
        collection: 'products',
        docId: 'p1',
        oldPath: '/products/slug-a',
        newPath: '/products/slug-b',
        existingRedirects: [],
      })

      assert.deepEqual(plan.deleteIds, [])
      assert.deepEqual(plan.updateIds, [])
      assert.equal(plan.upsertFromOld, 'create')
    })

    it('collapses redirect chains so A -> B becomes A -> C when B -> C occurs', () => {
      const plan = planSlugChangeRedirectOps({
        collection: 'products',
        docId: 'p1',
        oldPath: '/products/slug-b',
        newPath: '/products/slug-c',
        existingRedirects: [
          {
            id: 'r1',
            from: '/products/slug-a',
            to: {
              type: 'reference',
              reference: { relationTo: 'products', value: 'p1' },
            },
          },
        ],
      })

      assert.deepEqual(plan.deleteIds, [])
      assert.deepEqual(plan.updateIds, ['r1'])
      assert.equal(plan.upsertFromOld, 'create')
    })

    it('prevents redirect loops when reverting slug (A -> B then B -> A)', () => {
      const plan = planSlugChangeRedirectOps({
        collection: 'pages',
        docId: 'pg-1',
        oldPath: '/guide-b',
        newPath: '/guide-a',
        existingRedirects: [
          {
            id: 'r1',
            from: '/guide-a',
            to: {
              type: 'reference',
              reference: { relationTo: 'pages', value: 'pg-1' },
            },
          },
        ],
      })

      // Old redirect from /guide-a must be deleted so /guide-a does not loop back to /guide-b
      assert.deepEqual(plan.deleteIds, ['r1'])
      assert.equal(plan.upsertFromOld, 'create')
    })

    it('updates existing from === oldPath entry instead of creating duplicate redirects', () => {
      const plan = planSlugChangeRedirectOps({
        collection: 'blog-posts',
        docId: 'post-1',
        oldPath: '/blog/old-post',
        newPath: '/blog/new-post',
        existingRedirects: [
          {
            id: 'r-dup',
            from: '/blog/old-post',
            to: { type: 'custom', url: '/blog/intermediate' },
          },
        ],
      })

      assert.equal(plan.upsertFromOld, 'update')
      assert.equal(plan.existingOldRedirectId, 'r-dup')
    })

    it('never creates redirects for draft/unpublished docs across collections', async () => {
      assert.equal(isDocPublishedForRedirect('pages', { _status: 'draft', isPublished: true }), false)
      assert.equal(isDocPublishedForRedirect('pages', { _status: 'published', isPublished: false }), false)
      assert.equal(isDocPublishedForRedirect('pages', { _status: 'published', isPublished: true }), true)

      assert.equal(isDocPublishedForRedirect('blog-posts', { status: 'draft', isPublished: true }), false)
      assert.equal(isDocPublishedForRedirect('blog-posts', { status: 'published', isPublished: true }), true)

      assert.equal(isDocPublishedForRedirect('products', { isPublished: false }), false)
      assert.equal(isDocPublishedForRedirect('products', { isPublished: true }), true)
      assert.equal(isDocPublishedForRedirect('categories', { slug: 'hair-oil' }), true)

      let calledFind = false
      await syncSlugChangeRedirect({
        collection: 'pages',
        operation: 'update',
        previousDoc: { id: 'p1', slug: 'draft-one' },
        doc: { id: 'p1', slug: 'draft-two', _status: 'draft', isPublished: true },
        req: {
          payload: {
            find: async () => {
              calledFind = true
              return { docs: [] }
            },
          },
        },
      })
      assert.equal(calledFind, false)
    })

    it('maps collection slugs to storefront route paths', () => {
      assert.equal(buildCollectionRoutePath('products', 'lovixa-shampoo'), '/products/lovixa-shampoo')
      assert.equal(buildCollectionRoutePath('categories', 'hair-oil'), '/collections/hair-oil')
      assert.equal(buildCollectionRoutePath('blog-posts', 'rosemary-guide'), '/blog/rosemary-guide')
      assert.equal(buildCollectionRoutePath('pages', 'about'), '/about')
    })
  })

  describe('2. Middleware URL Normalization, Redirect Plugin & Excluded Prefixes', () => {
    it('normalizes uppercase and trailing slashes while preserving / and skipping admin/api/media/extensions', () => {
      assert.equal(normalizeStorefrontPathname('/'), '/')
      assert.equal(normalizeStorefrontPathname('/About'), '/about')
      assert.equal(normalizeStorefrontPathname('/products/'), '/products')
      assert.equal(normalizeStorefrontPathname('/Products/LOVIXA-Shampoo/'), '/products/lovixa-shampoo')

      // Must NOT alter API, Payload admin, Next internals, media, images, or file extensions
      assert.equal(normalizeStorefrontPathname('/api/webhooks/Razorpay/'), '/api/webhooks/Razorpay/')
      assert.equal(normalizeStorefrontPathname('/admin/collections/Products/'), '/admin/collections/Products/')
      assert.equal(normalizeStorefrontPathname('/_next/static/Chunk.JS'), '/_next/static/Chunk.JS')
      assert.equal(normalizeStorefrontPathname('/media/Banner.webp'), '/media/Banner.webp')
      assert.equal(normalizeStorefrontPathname('/images/Hero.JPG'), '/images/Hero.JPG')
      assert.equal(normalizeStorefrontPathname('/sitemap.xml'), '/sitemap.xml')
    })

    it('configures redirectsPlugin with products, pages, blog-posts, and categories, plus pages resolution in middleware', async () => {
      const cfg = await config
      const cfgSrc = readWorkspaceFile('src/payload.config.ts')
      assert.equal(
        cfgSrc.includes("collections: ['products', 'pages', 'blog-posts', 'categories']"),
        true,
      )
      assert.equal(Boolean(cfg.collections.find((c) => c.slug === 'redirects')), true)

      const mwSrc = readWorkspaceFile('src/middleware.ts')
      assert.equal(mwSrc.includes("ref.relationTo === 'pages'"), true)
      assert.equal(mwSrc.includes('NextResponse.redirect(url, 308)'), true)
    })
  })
})
