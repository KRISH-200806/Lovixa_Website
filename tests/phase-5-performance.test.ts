import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()

function readRel(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8')
}

describe('Phase 5 Performance, Caching, Security Headers & Streaming Skeletons', () => {
  it('1. Lazy-loads Sentry only when NEXT_PUBLIC_SENTRY_DSN is set', () => {
    const clientSentry = readRel('src/instrumentation-client.ts')
    assert.equal(
      /^\s*import\s+.*from\s+['"]@sentry\/nextjs['"]/m.test(clientSentry),
      false,
      'instrumentation-client must not statically import @sentry/nextjs',
    )
    assert.match(clientSentry, /NEXT_PUBLIC_SENTRY_DSN/)
    assert.match(clientSentry, /import\(['"]@sentry\/nextjs['"]\)/)
  })

  it('2. Uses click-to-load facade for Google Maps on contact page', () => {
    const contactClient = readRel('src/components/forms/ContactFormClient.tsx')
    assert.match(contactClient, /showInteractiveMap/)
    assert.match(contactClient, /Load Interactive Map/)
    assert.match(contactClient, /Open in Google Maps/)
  })

  it('3. Defers cart/auth/quick-view modals cleanly via DeferredChromeModals', () => {
    const layoutSrc = readRel('src/app/(store)/layout.tsx')
    assert.match(layoutSrc, /DeferredChromeModals/)
    assert.equal(layoutSrc.includes("from '@/components/cart/CartDrawer'"), false)
    assert.equal(layoutSrc.includes("from '@/components/auth/AuthModal'"), false)
  })

  it('4. Configures CSP-Report-Only, immutable static headers, and removes experimental.turbo', () => {
    const nextConfig = readRel('next.config.mjs')
    assert.match(nextConfig, /Content-Security-Policy-Report-Only/)
    assert.match(nextConfig, /\/images\/:path\*/)
    assert.match(nextConfig, /immutable/)
    assert.match(nextConfig, /outputFileTracingRoot/)
    assert.match(nextConfig, /turbopack/)
  })

  it('5. Keeps dynamic routes free of loading.tsx while streaming Suspense below notFound', () => {
    const dynamicRouteDirs = [
      'src/app/(store)/products/[slug]/loading.tsx',
      'src/app/(store)/collections/[slug]/loading.tsx',
      'src/app/(store)/blog/[slug]/loading.tsx',
      'src/app/(store)/[slug]/loading.tsx',
      'src/app/(store)/blog/loading.tsx',
      'src/app/(store)/products/loading.tsx',
    ]
    for (const rel of dynamicRouteDirs) {
      assert.equal(fs.existsSync(path.join(ROOT, rel)), false, `${rel} must remain absent to prevent soft-404`)
    }

    const blogIndex = readRel('src/app/(store)/blog/page.tsx')
    assert.match(blogIndex, /<Suspense fallback={<BlogListSkeleton \/>}>/)

    const blogPost = readRel('src/app/(store)/blog/[slug]/page.tsx')
    assert.ok(blogPost.indexOf('notFound()') < blogPost.indexOf('<Suspense'))

    const cmsShell = readRel('src/components/blocks/CmsPageShell.tsx')
    assert.match(cmsShell, /<Suspense fallback={<EditorialPageSkeleton \/>}>/)
  })
})
