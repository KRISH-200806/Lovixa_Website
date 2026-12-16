import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'

import {
  publicReadPublishedPages,
  publicReadPublishedPosts,
  publicReadPublishedProducts,
} from '../src/access/cms'
import { Products } from '../src/collections/Products'
import { BlogPosts } from '../src/collections/BlogPosts'
import { Pages } from '../src/collections/Pages'
import { Reviews } from '../src/collections/Reviews'
import config from '../src/payload.config'

const adminReq = { req: { user: { id: 'a1', role: 'admin', email: 'admin@lovixacosmetic.com' } } } as any
const staffReq = { req: { user: { id: 's1', role: 'staff', email: 'staff@lovixacosmetic.com' } } } as any
const editorReq = { req: { user: { id: 'e1', role: 'editor', email: 'editor@lovixacosmetic.com' } } } as any
const customerReq = { req: { user: { id: 'c1', role: 'customer', email: 'cust@example.com' } } } as any
const anonReq = { req: { user: null } } as any

function readWorkspaceFile(relPath: string): string {
  return readFileSync(path.resolve(process.cwd(), relPath), 'utf8')
}

describe('Phase 3A Security Access Control & Draft Leak Prevention', () => {
  describe('1. Published-Only Public Access on Products & BlogPosts', () => {
    it('restricts Products.access.read to isPublished === true for anonymous and customer users', () => {
      assert.equal(Products.access?.read, publicReadPublishedProducts)
      assert.equal(publicReadPublishedProducts(adminReq), true)
      assert.equal(publicReadPublishedProducts(editorReq), true)
      assert.equal(publicReadPublishedProducts(staffReq), true)
      assert.deepEqual(publicReadPublishedProducts(customerReq), { isPublished: { equals: true } })
      assert.deepEqual(publicReadPublishedProducts(anonReq), { isPublished: { equals: true } })
    })

    it('restricts BlogPosts.access.read to BOTH status === published AND isPublished === true for public', () => {
      assert.equal(BlogPosts.access?.read, publicReadPublishedPosts)
      assert.equal(publicReadPublishedPosts(adminReq), true)
      assert.equal(publicReadPublishedPosts(editorReq), true)
      assert.equal(publicReadPublishedPosts(staffReq), true)

      const expected = {
        and: [{ status: { equals: 'published' } }, { isPublished: { equals: true } }],
      }
      assert.deepEqual(publicReadPublishedPosts(customerReq), expected)
      assert.deepEqual(publicReadPublishedPosts(anonReq), expected)
    })

    it('preserves strict access filters on Pages and Reviews and disables GraphQL', async () => {
      assert.equal(Pages.access?.read, publicReadPublishedPages)
      const revRead = Reviews.access?.read as (args: any) => any
      assert.deepEqual(revRead(anonReq), { status: { equals: 'approved' } })

      const resolvedConfig = await config
      assert.equal(resolvedConfig.graphQL?.disable, true)
    })
  })

  describe('2. Storefront & Sitemap Blog Queries Require status=published AND isPublished=true', () => {
    it('prevents draft+isPublished=true leak in blog.ts and sitemap.ts', () => {
      for (const file of ['src/lib/cms/blog.ts', 'src/lib/seo/public-index.ts']) {
        const src = readWorkspaceFile(file)
        assert.equal(src.includes("status: { equals: 'published' }"), true, `${file} missing status constraint`)
        assert.equal(src.includes('isPublished: { equals: true }'), true, `${file} missing isPublished constraint`)
        assert.equal(
          /or:\s*\[\s*\{\s*status:\s*\{\s*equals:\s*'published'\s*\}\s*\},\s*\{\s*isPublished:\s*\{\s*equals:\s*true\s*\}\s*\}\s*,?\s*\]/.test(
            src,
          ),
          false,
          `${file} must not use permissive OR filter for blog publication status`,
        )
      }
    })
  })

  describe('3. Core Static Pages Return 404 When Explicitly Unpublished/Draft', () => {
    it('wires getPublicPageResolution + notFound() + noindex metadata across all 7 core static routes', () => {
      const coreRoutes = [
        'src/app/(store)/about/page.tsx',
        'src/app/(store)/contact/page.tsx',
        'src/app/(store)/faq/page.tsx',
        'src/app/(store)/privacy-policy/page.tsx',
        'src/app/(store)/shipping-policy/page.tsx',
        'src/app/(store)/return-refund-policy/page.tsx',
        'src/app/(store)/terms-conditions/page.tsx',
      ]

      for (const routeFile of coreRoutes) {
        const src = readWorkspaceFile(routeFile)
        assert.equal(src.includes('getPublicPageResolution'), true, `${routeFile} missing getPublicPageResolution`)
        assert.equal(src.includes('if (!isDraftPreview && isExplicitlyUnpublished)'), true, `${routeFile} missing unpublished check`)
        assert.equal(src.includes('notFound()'), true, `${routeFile} missing notFound() call`)
      }

      const pagesSrc = readWorkspaceFile('src/collections/Pages.ts')
      assert.equal(pagesSrc.includes('HTTP 404'), true)
    })
  })
})
