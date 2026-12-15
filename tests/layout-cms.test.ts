import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'

import { isValidCmsHref, validateCmsUrl } from '../src/lib/cms/validate-link'
import {
  DEFAULT_ANNOUNCEMENT_BAR,
  DEFAULT_FOOTER,
  DEFAULT_HEADER,
  normalizeAnnouncementBar,
  normalizeFooter,
  normalizeHeader,
} from '../src/lib/cms/layout'
import { buildMissingGlobalPatch, LAYOUT_GLOBAL_DEFAULTS } from '../src/lib/cms/seed-layout-defaults'
import { AnnouncementBar } from '../src/globals/AnnouncementBar'
import { Header } from '../src/globals/Header'
import { Footer } from '../src/globals/Footer'

const adminReq = { req: { user: { id: 'a1', role: 'admin', email: 'admin@lovixacosmetic.com' } } } as any
const editorReq = { req: { user: { id: 'e1', role: 'editor', email: 'editor@lovixacosmetic.com' } } } as any
const customerReq = { req: { user: { id: 'c1', role: 'customer', email: 'cust@example.com' } } } as any
const anonReq = { req: { user: null } } as any

describe('Step 2B Layout Chrome CMS & Fallbacks', () => {
  describe('1. Link Validation Helper (internal "/" or external "https://")', () => {
    it('accepts valid internal paths and https URLs', () => {
      assert.equal(isValidCmsHref('/'), true)
      assert.equal(isValidCmsHref('/products'), true)
      assert.equal(isValidCmsHref('/#collection'), true)
      assert.equal(isValidCmsHref('/products?concern=hair-fall'), true)
      assert.equal(isValidCmsHref('https://wa.me/919712460509'), true)
      assert.equal(validateCmsUrl('/shipping-policy'), true)
      assert.equal(validateCmsUrl('https://www.instagram.com/lovixa'), true)
    })

    it('rejects protocol-relative, insecure http, javascript, and bare paths', () => {
      assert.equal(isValidCmsHref('//evil.com'), false)
      assert.equal(isValidCmsHref('http://example.com'), false)
      assert.equal(isValidCmsHref('javascript:alert(1)'), false)
      assert.equal(isValidCmsHref('products'), false)

      assert.notEqual(validateCmsUrl('//evil.com'), true)
      assert.notEqual(validateCmsUrl('http://example.com'), true)
      assert.notEqual(validateCmsUrl('products'), true)
    })

    it('respects required vs optional link rules', () => {
      assert.equal(validateCmsUrl('', { required: false }), true)
      assert.equal(validateCmsUrl(undefined, { required: false }), true)
      assert.notEqual(validateCmsUrl('', { required: true }), true)
    })
  })

  describe('2. Safe Fallback Normalization (empty / null / malformed globals)', () => {
    it('normalizeAnnouncementBar returns exact default items when doc is null or empty', () => {
      assert.deepEqual(normalizeAnnouncementBar(null), DEFAULT_ANNOUNCEMENT_BAR)
      assert.deepEqual(normalizeAnnouncementBar({}), DEFAULT_ANNOUNCEMENT_BAR)
      assert.deepEqual(normalizeAnnouncementBar({ messages: [] }), DEFAULT_ANNOUNCEMENT_BAR)
    })

    it('normalizeAnnouncementBar respects enabled=false toggle and sanitizes bad links', () => {
      const normalized = normalizeAnnouncementBar({
        enabled: false,
        backgroundColor: '#111111',
        messages: [
          { iconType: 'tag', text: 'Custom Sale', link: 'javascript:alert(1)' },
        ],
      })
      assert.equal(normalized.enabled, false)
      assert.equal(normalized.backgroundColor, '#111111')
      assert.equal(normalized.messages[0]?.text, 'Custom Sale')
      assert.equal(normalized.messages[0]?.link, '/products')
    })

    it('normalizeHeader returns default nav and search settings when doc is null or empty', () => {
      assert.deepEqual(normalizeHeader(null), DEFAULT_HEADER)
      assert.deepEqual(normalizeHeader({}), DEFAULT_HEADER)
      assert.deepEqual(normalizeHeader({ navItems: [] }), DEFAULT_HEADER)
    })

    it('normalizeHeader preserves nested children, CTA toggle, and live search chips', () => {
      const normalized = normalizeHeader({
        navItems: [
          {
            label: 'Hair Care',
            link: '/collections/hair-care',
            showOnDesktop: true,
            showOnMobile: true,
            children: [
              { label: 'Shampoo', link: '/collections/shampoo', badge: 'New' },
              { label: 'Bad Child', link: 'http://bad.test' },
            ],
          },
        ],
        ctaButton: { enabled: true, label: 'Order Now', link: '/products' },
        searchSettings: {
          searchPlaceholder: 'Find hair oil...',
          quickSearchChips: [{ label: 'Shampoo' }, { label: 'Oil' }],
        },
      })

      assert.equal(normalized.navItems.length, 1)
      assert.equal(normalized.navItems[0]?.children.length, 2)
      assert.equal(normalized.navItems[0]?.children[0]?.link, '/collections/shampoo')
      assert.equal(normalized.navItems[0]?.children[1]?.link, '/products')
      assert.deepEqual(normalized.ctaButton, { enabled: true, label: 'Order Now', link: '/products' })
      assert.deepEqual(normalized.searchSettings.quickSearchChips, ['Shampoo', 'Oil'])
    })

    it('normalizeFooter returns exact defaults when doc is null or empty', () => {
      assert.deepEqual(normalizeFooter(null), DEFAULT_FOOTER)
      assert.deepEqual(normalizeFooter({}), DEFAULT_FOOTER)
    })

    it('normalizeFooter derives topCategories from featuredCategories when manual list is empty', () => {
      const normalized = normalizeFooter({
        featuredCategories: [
          { name: 'Botanical Oils', slug: 'hair-oil' },
          { name: 'Herbal Shampoos', slug: 'shampoo' },
        ],
        showPaymentBadges: false,
      })

      assert.deepEqual(normalized.topCategories, [
        { label: 'Botanical Oils', link: '/collections/hair-oil' },
        { label: 'Herbal Shampoos', link: '/collections/shampoo' },
      ])
      assert.equal(normalized.showPaymentBadges, false)
    })
  })

  describe('3. Idempotent Seeding (never overwrite existing admin edits)', () => {
    it('fills all missing fields when existing global doc is empty', () => {
      const patch = buildMissingGlobalPatch({}, LAYOUT_GLOBAL_DEFAULTS['announcement-bar'])
      assert.equal(patch.enabled, true)
      assert.equal(patch.backgroundColor, '#6B2D5C')
      assert.equal(Array.isArray(patch.messages), true)
      assert.equal((patch.messages as unknown[]).length, 4)
    })

    it('preserves existing admin values including false toggles and partial nested objects', () => {
      const patch = buildMissingGlobalPatch(
        {
          enabled: false,
          backgroundColor: '#222222',
          messages: [{ iconType: 'tag', text: 'Admin Promo', link: '/products' }],
        },
        LAYOUT_GLOBAL_DEFAULTS['announcement-bar'],
      )
      assert.equal('enabled' in patch, false)
      assert.equal('backgroundColor' in patch, false)
      assert.equal('messages' in patch, false)
      assert.equal(patch.textColor, '#FFFFFF')
      assert.equal(patch.borderColor, '#562349')

      const headerPatch = buildMissingGlobalPatch(
        {
          ctaButton: { enabled: true, label: 'Custom CTA', link: '/offers' },
        },
        LAYOUT_GLOBAL_DEFAULTS.header,
      )
      assert.equal(headerPatch.ctaButton, undefined)
      assert.equal(Array.isArray(headerPatch.navItems), true)
      assert.ok(headerPatch.searchSettings)
    })
  })

  describe('4. Globals Access, Revalidation Hooks & Single Social Source', () => {
    it('AnnouncementBar, Header, and Footer restrict update to admin/editor and register afterChange hooks', () => {
      for (const globalCfg of [AnnouncementBar, Header, Footer]) {
        const hooks = globalCfg.hooks?.afterChange
        assert.ok(Array.isArray(hooks) && hooks.length >= 1, `${globalCfg.slug} missing afterChange hook`)

        const updateFn = globalCfg.access?.update as (args: any) => boolean
        assert.equal(updateFn(adminReq), true)
        assert.equal(updateFn(editorReq), true)
        assert.equal(updateFn(customerReq), false)
        assert.equal(updateFn(anonReq), false)
      }
    })

    it('Footer.tsx uses storeSettings.socialLinks instead of hardcoded social URLs', () => {
      const footerPath = path.join(process.cwd(), 'src/components/layout/Footer.tsx')
      const source = readFileSync(footerPath, 'utf8')
      assert.equal(source.includes('instagram.com/lovixa'), false)
      assert.equal(source.includes('facebook.com/lovixa'), false)
      assert.equal(source.includes('storeSettings?.socialLinks'), true)
    })
  })
})
