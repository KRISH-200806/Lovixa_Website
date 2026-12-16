import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

import { COSMETIC_PRODUCTS } from '../src/lib/constants/cosmetics-catalog'
import {
  DEFAULT_ANNOUNCEMENT_BAR,
  DEFAULT_HEADER_SEARCH_PRODUCTS,
} from '../src/lib/cms/layout-defaults'
import { CONSENT_REQUIRED } from '../src/lib/cookieConsent'
import { evaluateCouponValidation } from '../src/lib/coupons/evaluate-coupon'

const ROOT = process.cwd()
function readRel(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8')
}

describe('Phase 6 Commit 3: CMS-only Coupons, Aligned Prices & DPDP Consent', () => {
  it('1. removes hardcoded CAMPAIGN_FALLBACKS and WELCOME10 placeholder from coupon & checkout code', () => {
    const evalSrc = readRel('src/lib/coupons/evaluate-coupon.ts')
    assert.equal(evalSrc.includes('CAMPAIGN_FALLBACKS'), false)

    const checkoutSrc = readRel('src/app/(store)/checkout/page.tsx')
    assert.equal(checkoutSrc.includes('WELCOME10'), false)

    for (const code of ['LOVIXA15', 'WELCOME10', 'GLOW15', 'LOVIXA20']) {
      const res = evaluateCouponValidation({
        couponDoc: null,
        rawCode: code,
        subtotal: 2000,
      })
      assert.equal(res.ok, false)
    }
  })

  it('2. aligns fallback catalog prices to authoritative INR 399 / 299 / 649 set and dynamic discount math', () => {
    const shampoo = COSMETIC_PRODUCTS.find((p) => p.slug === 'lovixa-shampoo')
    const hairOil = COSMETIC_PRODUCTS.find((p) => p.slug === 'lovixa-hair-oil')
    const duo = COSMETIC_PRODUCTS.find((p) => p.slug === 'lovixa-hair-care-duo')

    assert.equal(shampoo?.price, 399)
    assert.equal(shampoo?.compareAtPrice, 699)
    assert.equal(hairOil?.price, 299)
    assert.equal(hairOil?.compareAtPrice, 399)
    assert.equal(duo?.price, 649)
    assert.equal(duo?.compareAtPrice, 999)

    assert.equal(DEFAULT_ANNOUNCEMENT_BAR.messages.length > 0, true)
    assert.equal(
      DEFAULT_HEADER_SEARCH_PRODUCTS.find((p) => p.slug === 'lovixa-shampoo')?.price,
      399,
    )
    assert.equal(
      DEFAULT_HEADER_SEARCH_PRODUCTS.find((p) => p.slug === 'lovixa-hair-oil')?.price,
      299,
    )

    const promoSrc = readRel('src/components/home/LovixaPromoBanner.tsx')
    assert.equal(promoSrc.includes('computedSavingsPct'), true)
    assert.equal(promoSrc.includes('offerPrice = typeof data?.offerPrice === \'number\' && data.offerPrice >= 100 ? data.offerPrice : 649'), true)

    const concernsSrc = readRel('src/components/home/LovixaConcerns.tsx')
    assert.equal(concernsSrc.includes('selectedConcern.compareAtPrice - selectedConcern.price'), true)
    assert.equal(concernsSrc.includes('price: 649'), true)
  })

  it('3. enforces DPDP consent default ON and gates GA4 + Meta Pixel behind ConsentBannerAndScripts', () => {
    assert.equal(CONSENT_REQUIRED, true)

    const consentSrc = readRel('src/components/consent/ConsentBannerAndScripts.tsx')
    assert.equal(consentSrc.includes('useAnalyticsConsent()'), true)
    assert.equal(consentSrc.includes('consentGranted && googleAnalyticsId'), true)
    assert.equal(consentSrc.includes('consentGranted && metaPixelId'), true)
    assert.equal(consentSrc.includes('min-h-[44px]'), true)

    const layoutSrc = readRel('src/app/(store)/layout.tsx')
    assert.equal(layoutSrc.includes('ConsentBannerAndScripts'), true)
    assert.equal(layoutSrc.includes('googletagmanager.com/gtag/js'), false)
    assert.equal(layoutSrc.includes('fbevents.js'), false)
  })
})
