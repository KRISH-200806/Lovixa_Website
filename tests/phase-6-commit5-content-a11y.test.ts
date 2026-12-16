import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

import { DEFAULT_UI_COPY } from '../src/lib/cms/ui-copy-defaults'
import { PRODUCTS_ARCHIVE_DEFAULTS } from '../src/lib/cms/archive-cms'

const ROOT = process.cwd()
function readRel(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8')
}

describe('Phase 6 Commit 5: Content Claims, A11y, Checkout Copy & Operations Docs', () => {
  it('1. removes off-catalog skincare wording, trailing comma in /products H1, and overstated cosmetic claims', () => {
    assert.equal(PRODUCTS_ARCHIVE_DEFAULTS.banner.title, 'Mindfully Formulated Hair Care')

    const splitBlock = readRel('src/blocks/SplitStoryBlock.ts')
    assert.equal(splitBlock.includes('real hair and skin'), false)

    const aboutMigration = readRel('src/lib/cms/about-migration.ts')
    assert.equal(/hair and skin|skin essentials|balanced pH|pH-conscious/i.test(aboutMigration), false)

    const uiDefaults = readRel('src/lib/cms/ui-copy-defaults.ts')
    assert.equal(/skincare|skin essentials/i.test(uiDefaults), false)

    const productClient = readRel('src/app/(store)/products/[slug]/ProductDetailClient.tsx')
    assert.equal(productClient.includes('Key Benefits &amp; Verified Results'), false)
    assert.equal(productClient.includes('Key Highlights &amp; Routine Notes'), true)

    const productsSchema = readRel('src/collections/Products.ts')
    assert.equal(productsSchema.includes('Lab Notes'), false)
    assert.equal(productsSchema.includes('Batch Testing Notes'), false)

    const headerSchema = readRel('src/globals/Header.ts')
    assert.equal(headerSchema.includes('100% Authentic Ayurvedic'), false)

    const homepageSchema = readRel('src/globals/Homepage.ts')
    assert.equal(homepageSchema.includes('100% Authentic Ayurvedic'), false)
  })

  it('2. adds keyboard focus rings, aria-expanded, dialog roles, Escape handlers, and >=44px tap targets', () => {
    const globalsCss = readRel('src/app/globals.css')
    assert.equal(globalsCss.includes('input:focus-visible'), true)

    const hero = readRel('src/components/home/LovixaHero.tsx')
    assert.equal(hero.includes('min-w-[44px] min-h-[44px]'), true)

    const header = readRel('src/components/layout/Header.tsx')
    assert.equal(header.includes('aria-expanded={mobileMenuOpen}'), true)
    assert.equal(header.includes('role="dialog"'), true)
    assert.equal(header.includes("e.key === 'Escape'"), true)
    assert.equal(header.includes('min-w-[44px] min-h-[44px]'), true)

    const concerns = readRel('src/components/home/LovixaConcerns.tsx')
    assert.equal(concerns.includes('role="dialog"'), true)
    assert.equal(concerns.includes("e.key === 'Escape'"), true)

    const catalog = readRel('src/app/(store)/products/ProductsCatalog.tsx')
    assert.equal(catalog.includes('aria-expanded={openAccordions.availability}'), true)
    assert.equal(catalog.includes('aria-label="Clear product search"'), true)
    assert.equal(catalog.includes('aria-label="Close product filters"'), true)

    const detail = readRel('src/app/(store)/products/[slug]/ProductDetailClient.tsx')
    assert.equal(detail.includes("aria-expanded={openAccordion === 'benefits'}"), true)
  })

  it('3. exposes checkout copy in UiCopy defaults and documents production operations runbook', () => {
    assert.equal(typeof DEFAULT_UI_COPY.checkout.heading, 'string')
    assert.ok(DEFAULT_UI_COPY.checkout.ctaButtonLabel.includes('WhatsApp'))

    const checkout = readRel('src/app/(store)/checkout/page.tsx')
    assert.equal(checkout.includes('useLayoutChrome()'), true)
    assert.equal(checkout.includes('checkoutCopy.ctaButtonLabel'), true)

    const ops = readRel('docs/OPERATIONS.md')
    assert.equal(ops.includes('Backup & Restore Runbook'), true)
    assert.equal(ops.includes('/api/health'), true)
    assert.equal(ops.includes('DPDP Act 2023'), true)
  })
})
