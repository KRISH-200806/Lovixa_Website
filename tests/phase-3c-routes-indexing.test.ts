import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

import {
  CORE_INDEXABLE_ROUTES,
  EXCLUDED_PAGE_SLUGS,
  isIndexableBlogPost,
  isIndexableCustomPage,
  isIndexableProduct,
} from '../src/lib/seo/public-index'
import robots from '../src/app/robots'

function readWorkspaceFile(relPath: string): string {
  return readFileSync(path.resolve(process.cwd(), relPath), 'utf8')
}

describe('Phase 3C Routes, StaticParams, Sitemap, llms.txt & Cleanup', () => {
  describe('1. generateStaticParams & dynamicParams on All Dynamic Routes', () => {
    it('exports generateStaticParams and explicit dynamicParams = true on products, collections, blog, and [slug]', () => {
      const dynamicRoutes = [
        'src/app/(store)/products/[slug]/page.tsx',
        'src/app/(store)/collections/[slug]/page.tsx',
        'src/app/(store)/blog/[slug]/page.tsx',
        'src/app/(store)/[slug]/page.tsx',
      ]

      for (const rel of dynamicRoutes) {
        const src = readWorkspaceFile(rel)
        assert.equal(src.includes('export async function generateStaticParams'), true, `${rel} missing generateStaticParams`)
        assert.equal(src.includes('export const dynamicParams = true'), true, `${rel} missing dynamicParams = true`)
      }
    })
  })

  describe('2. Unified Sitemap & llms.txt Inventory Exclusions', () => {
    it('wires both sitemap.ts and llms.txt/route.ts to getPublicIndexableInventory()', () => {
      const sitemapSrc = readWorkspaceFile('src/app/sitemap.ts')
      const llmsSrc = readWorkspaceFile('src/app/llms.txt/route.ts')

      assert.equal(sitemapSrc.includes('getPublicIndexableInventory()'), true)
      assert.equal(sitemapSrc.includes('CORE_INDEXABLE_ROUTES'), true)
      assert.equal(llmsSrc.includes('getPublicIndexableInventory()'), true)
      assert.equal(llmsSrc.includes('CORE_INDEXABLE_ROUTES'), true)
    })

    it('excludes draft/unpublished/noIndex docs and private utility slugs from sitemap & llms.txt filters', () => {
      // Blog posts require status === published AND isPublished === true AND !noIndex
      assert.equal(
        isIndexableBlogPost({ slug: 'live', status: 'published', isPublished: true }),
        true,
      )
      assert.equal(
        isIndexableBlogPost({ slug: 'leak', status: 'draft', isPublished: true }),
        false,
      )
      assert.equal(
        isIndexableBlogPost({ slug: 'unpub', status: 'published', isPublished: false }),
        false,
      )
      assert.equal(
        isIndexableBlogPost({ slug: 'hidden', status: 'published', isPublished: true, seo: { noIndex: true } }),
        false,
      )

      // Products require isPublished === true AND !noIndex
      assert.equal(isIndexableProduct({ slug: 'shampoo', isPublished: true }), true)
      assert.equal(isIndexableProduct({ slug: 'hidden-prod', isPublished: false }), false)
      assert.equal(
        isIndexableProduct({ slug: 'noindex-prod', isPublished: true, seo: { noIndex: true } }),
        false,
      )

      // Custom pages exclude drafts, unpublished, noIndex, and private utility/core slugs
      assert.equal(
        isIndexableCustomPage({ slug: 'ayurvedic-ingredients', _status: 'published', isPublished: true }),
        true,
      )
      assert.equal(
        isIndexableCustomPage({ slug: 'draft-guide', _status: 'draft', isPublished: true }),
        false,
      )
      assert.equal(
        isIndexableCustomPage({ slug: 'unpub-guide', _status: 'published', isPublished: false }),
        false,
      )
      assert.equal(
        isIndexableCustomPage({ slug: 'noindex-guide', _status: 'published', isPublished: true, seo: { noIndex: true } }),
        false,
      )

      const blockedSlugs = [
        'cart',
        'checkout',
        'account',
        'login',
        'register',
        'wishlist',
        'admin',
        'api',
        'seo-report',
        'our-story',
        'refund-policy',
        'terms',
      ]
      for (const s of blockedSlugs) {
        assert.equal(EXCLUDED_PAGE_SLUGS.has(s), true, `${s} must be excluded`)
        assert.equal(
          CORE_INDEXABLE_ROUTES.some((r) => r.path === `/${s}`),
          false,
          `/${s} must not be in CORE_INDEXABLE_ROUTES`,
        )
      }
    })
  })

  describe('3. Robots Disallows & Shadowed Alias Removal', () => {
    it('disallows utility/private routes and advertises sitemap in robots.ts', () => {
      const cfg = robots()
      const rules = Array.isArray(cfg.rules) ? cfg.rules : [cfg.rules]
      const disallow = rules.flatMap((r) => (Array.isArray(r.disallow) ? r.disallow : r.disallow ? [r.disallow] : []))

      for (const pathItem of [
        '/admin',
        '/api/',
        '/account',
        '/checkout',
        '/cart',
        '/login',
        '/register',
        '/wishlist',
        '/seo-report',
      ]) {
        assert.equal(disallow.includes(pathItem), true, `robots.ts missing disallow "${pathItem}"`)
      }

      assert.equal(typeof cfg.sitemap === 'string' && cfg.sitemap.endsWith('/sitemap.xml'), true)
    })

    it('removes shadowed alias page files & soft-404 loading.tsx wrappers while preserving 308 permanent redirects', () => {
      assert.equal(existsSync(path.join(process.cwd(), 'src/app/(store)/our-story/page.tsx')), false)
      assert.equal(existsSync(path.join(process.cwd(), 'src/app/(store)/refund-policy/page.tsx')), false)
      assert.equal(existsSync(path.join(process.cwd(), 'src/app/(store)/terms/page.tsx')), false)
      assert.equal(existsSync(path.join(process.cwd(), 'src/app/(store)/loading.tsx')), false)
      assert.equal(existsSync(path.join(process.cwd(), 'src/app/(store)/products/loading.tsx')), false)
      assert.equal(existsSync(path.join(process.cwd(), 'src/app/(store)/blog/loading.tsx')), false)
      assert.equal(existsSync(path.join(process.cwd(), 'src/app/(store)/[slug]/loading.tsx')), false)
      assert.equal(existsSync(path.join(process.cwd(), 'src/app/(store)/products/[slug]/loading.tsx')), false)
      assert.equal(existsSync(path.join(process.cwd(), 'src/app/(store)/blog/[slug]/loading.tsx')), false)
      assert.equal(existsSync(path.join(process.cwd(), 'src/app/(store)/collections/[slug]/loading.tsx')), false)

      const nextConfigSrc = readWorkspaceFile('next.config.mjs')
      assert.equal(nextConfigSrc.includes("source: '/collections'"), true)
      assert.equal(nextConfigSrc.includes("source: '/our-story'"), true)
      assert.equal(nextConfigSrc.includes("source: '/refund-policy'"), true)
      assert.equal(nextConfigSrc.includes("source: '/terms'"), true)
      assert.equal(nextConfigSrc.includes('skipTrailingSlashRedirect: true'), true)
      assert.equal(nextConfigSrc.includes('permanent: true'), true)
    })
  })
})
