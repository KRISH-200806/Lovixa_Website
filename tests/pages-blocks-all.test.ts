import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { BlockRenderer } from '../src/components/blocks/BlockRenderer'
import { Pages } from '../src/collections/Pages'
import {
  buildContactLayoutFromLegacy,
  buildFaqLayoutFromLegacy,
  buildGenericLayoutFromLegacy,
  buildPolicyLayoutFromLegacy,
  planContactMigration,
  planFaqMigration,
  planPolicyMigration,
} from '../src/lib/cms/pages-migration'
import { ensureUniqueSlug, isReservedPageSlug, validatePageSlug } from '../src/lib/cms/slug'

const adminReq = { req: { user: { id: 'a1', role: 'admin', email: 'admin@lovixacosmetic.com' } } } as any
const editorReq = { req: { user: { id: 'e1', role: 'editor', email: 'editor@lovixacosmetic.com' } } } as any
const customerReq = { req: { user: { id: 'c1', role: 'customer', email: 'cust@example.com' } } } as any
const anonReq = { req: { user: null } } as any

describe('Step 2C Full Pages Rollout (Contact, FAQ, Policies, [slug])', () => {
  describe('1. Per-Page Idempotent Migrations', () => {
    it('migrates contact page to heroBanner -> contactSection -> newsletter and skips when populated', () => {
      const legacyContact = {
        id: 'contact-1',
        title: 'Contact Us & Concierge',
        slug: 'contact',
        badge: 'GET IN TOUCH',
        highlightTitle: 'Let’s Begin A Conversation',
        subtitle: 'Contact subtitle',
        headerImageUrl: '/images/lovixa-panoramic-hero.jpg',
        contactInfo: {
          phone: '+91 97124 60509',
          supportHours: 'Mon - Sat: 10:00 AM – 6:00 PM',
          email: 'lovixacosmetic@gmail.com',
          emailNote: 'Dedicated support',
          address: 'Surat, Gujarat',
          whatsappNumber: '919712460509',
          introSubtitle: 'Fill the form below',
          socialLinks: [{ platform: 'instagram' as const, url: 'https://www.instagram.com/lovixa_cosmetic' }],
        },
      }

      const plan1 = planContactMigration({ publishedDoc: legacyContact })
      assert.equal(plan1.action, 'migrate')
      if (plan1.action !== 'migrate') return

      assert.deepEqual(
        plan1.layout.map((b) => b.blockType),
        ['heroBanner', 'contactSection', 'newsletter'],
      )
      assert.equal(plan1.layout[1].heading, 'Send Us A Message')
      assert.equal(plan1.layout[1].submitButtonLabel, 'Submit Message')
      assert.equal(plan1.layout[2].heading, 'JOIN THE LOVIXA FAMILY')

      const plan2 = planContactMigration({
        publishedDoc: { ...legacyContact, layout: plan1.layout },
      })
      assert.deepEqual(plan2, {
        action: 'skip',
        reason: 'layout-already-populated',
        existingBlockCount: 3,
      })
    })

    it('migrates faq page to heroBanner -> faqAccordion -> ctaBanner and preserves CMS categories', () => {
      const legacyFaq = {
        id: 'faq-1',
        title: 'Frequently Asked Questions',
        slug: 'faq',
        badge: 'CLEAR & HONEST ANSWERS',
        faqItems: [
          { question: 'Q1?', answer: 'A1', category: 'products' },
          { question: 'Q2?', answer: 'A2', category: 'shipping' },
        ],
      }

      const plan1 = planFaqMigration({ publishedDoc: legacyFaq })
      assert.equal(plan1.action, 'migrate')
      if (plan1.action !== 'migrate') return

      assert.deepEqual(
        plan1.layout.map((b) => b.blockType),
        ['heroBanner', 'faqAccordion', 'ctaBanner'],
      )
      assert.equal((plan1.layout[1].categories as any[]).length, 5)
      assert.equal((plan1.layout[1].items as any[]).length, 2)
      assert.equal(plan1.layout[2].buttonLink, 'mailto:lovixacosmetic@gmail.com')
      assert.equal(plan1.layout[2].showPolicyNavigation, true)

      const plan2 = planFaqMigration({
        publishedDoc: legacyFaq,
        draftDoc: { ...legacyFaq, layout: plan1.layout },
      })
      assert.deepEqual(plan2, {
        action: 'skip',
        reason: 'layout-already-populated',
        existingBlockCount: 3,
      })
    })

    it('migrates all 4 policy pages idempotently with CMS lastUpdated and PolicyNavigation toggle', () => {
      const policySlugs = [
        'privacy-policy',
        'shipping-policy',
        'return-refund-policy',
        'terms-conditions',
      ] as const

      for (const slug of policySlugs) {
        const legacyPolicy = {
          id: `doc-${slug}`,
          title: `Title for ${slug}`,
          slug,
          lastUpdated: 'December 2026 • LOVIXA COSMETIC',
          sections: [{ heading: '1. Clause', content: 'Clause body.' }],
        }

        const plan1 = planPolicyMigration(slug, { publishedDoc: legacyPolicy })
        assert.equal(plan1.action, 'migrate', `${slug} should migrate`)
        if (plan1.action !== 'migrate') continue

        assert.deepEqual(
          plan1.layout.map((b) => b.blockType),
          ['heroBanner', 'policySections'],
        )
        assert.equal(plan1.layout[1].lastUpdated, 'December 2026 • LOVIXA COSMETIC')
        assert.equal(plan1.layout[1].showPolicyNavigation, true)
        assert.equal(plan1.layout[1].variant, 'clean')

        const plan2 = planPolicyMigration(slug, {
          publishedDoc: { ...legacyPolicy, layout: plan1.layout },
        })
        assert.deepEqual(plan2, {
          action: 'skip',
          reason: 'layout-already-populated',
          existingBlockCount: 2,
        })
      }
    })
  })

  describe('2. Reserved Slug Rejection & Core Slug Preservation', () => {
    it('rejects all reserved slugs when creating new pages or renaming another page', () => {
      const reserved = [
        'about',
        'contact',
        'faq',
        'products',
        'blog',
        'cart',
        'checkout',
        'account',
        'login',
        'register',
        'admin',
        'api',
        'our-story',
        'refund-policy',
        'terms',
      ]

      for (const slug of reserved) {
        assert.equal(isReservedPageSlug(slug), true, `${slug} should be marked reserved`)
        assert.notEqual(
          validatePageSlug(slug),
          true,
          `standalone validatePageSlug must reject "${slug}"`,
        )
        assert.notEqual(
          validatePageSlug(slug, { operation: 'create' }),
          true,
          `create must reject reserved slug "${slug}"`,
        )
        assert.notEqual(
          validatePageSlug(slug, {
            id: 'other-doc',
            operation: 'update',
            existingDocSlug: 'custom-landing-page',
          }),
          true,
          `renaming another page to reserved slug "${slug}" must be rejected`,
        )
      }
    })

    it('allows existing core pages to keep their own unchanged slug on update and skips reserved slugs in ensureUniqueSlug', () => {
      for (const core of [
        'about',
        'contact',
        'faq',
        'privacy-policy',
        'shipping-policy',
        'return-refund-policy',
        'terms-conditions',
      ]) {
        assert.equal(
          validatePageSlug(core, {
            id: `doc-${core}`,
            operation: 'update',
            existingDocSlug: core,
          }),
          true,
        )
      }

      assert.equal(ensureUniqueSlug('Products', []), 'products-2')
      assert.equal(ensureUniqueSlug('About', []), 'about-2')
      assert.equal(ensureUniqueSlug('Summer Ritual Guide', []), 'summer-ritual-guide')
    })
  })

  describe('3. Drafts Not Public & Re-Export Routes', () => {
    it('all storefront page routes enforce verified admin draft preview and BlockRenderer/CmsPageShell', () => {
      const routeFiles = [
        'src/app/(store)/about/page.tsx',
        'src/app/(store)/contact/page.tsx',
        'src/app/(store)/faq/page.tsx',
        'src/app/(store)/privacy-policy/page.tsx',
        'src/app/(store)/shipping-policy/page.tsx',
        'src/app/(store)/return-refund-policy/page.tsx',
        'src/app/(store)/terms-conditions/page.tsx',
        'src/app/(store)/[slug]/page.tsx',
      ]

      for (const relPath of routeFiles) {
        const src = readFileSync(path.join(process.cwd(), relPath), 'utf8')
        assert.equal(src.includes('isVerifiedAdminDraftPreview'), true, `${relPath} missing draft preview guard`)
        assert.equal(src.includes('CmsPageShell'), true, `${relPath} missing CmsPageShell`)
      }

      const nextConfigSrc = readFileSync(path.join(process.cwd(), 'next.config.mjs'), 'utf8')
      assert.equal(nextConfigSrc.includes("source: '/refund-policy'"), true)
      assert.equal(nextConfigSrc.includes("destination: '/return-refund-policy'"), true)
      assert.equal(nextConfigSrc.includes("source: '/terms'"), true)
      assert.equal(nextConfigSrc.includes("destination: '/terms-conditions'"), true)

      const readFn = Pages.access?.read as (args: any) => any
      assert.equal(readFn(adminReq), true)
      assert.equal(readFn(editorReq), true)
      assert.deepEqual(readFn(customerReq), {
        and: [{ _status: { not_equals: 'draft' } }, { isPublished: { not_equals: false } }],
      })
      assert.deepEqual(readFn(anonReq), {
        and: [{ _status: { not_equals: 'draft' } }, { isPublished: { not_equals: false } }],
      })
    })
  })

  describe('4. All Page Block Sequences Render Without Crash', () => {
    it('renders contact, faq, policy, generic [slug], and unknown blocks via BlockRenderer', () => {
      const contactBlocks = buildContactLayoutFromLegacy(null)
      const faqBlocks = buildFaqLayoutFromLegacy(null)
      const policyBlocks = buildPolicyLayoutFromLegacy('privacy-policy', {
        title: 'Privacy Policy',
        lastUpdated: 'December 2026 • LOVIXA COSMETIC',
        sections: [{ heading: '1. Intro', content: 'Safe body' }],
      })
      const genericBlocks = buildGenericLayoutFromLegacy({
        id: 'g-1',
        title: 'Botanical Guide',
        slug: 'botanical-guide',
        sections: [{ heading: 'Step 1', content: 'Oil scalp.' }],
      })

      const contactHtml = renderToStaticMarkup(
        React.createElement(BlockRenderer, { blocks: contactBlocks, pageTitle: 'Contact' }),
      )
      assert.ok(contactHtml.includes('id="hero"'))
      assert.ok(contactHtml.includes('id="contact-details"'))
      assert.ok(contactHtml.includes('id="newsletter"'))
      assert.ok(contactHtml.includes('Send Us A Message'))

      const faqHtml = renderToStaticMarkup(
        React.createElement(BlockRenderer, { blocks: faqBlocks, pageTitle: 'FAQ' }),
      )
      assert.ok(faqHtml.includes('id="faq-list"'))
      assert.ok(faqHtml.includes('id="faq-support-cta"'))
      assert.ok(faqHtml.includes('Formulations &amp; Products'))
      assert.ok(faqHtml.includes('mailto:lovixacosmetic@gmail.com'))

      const policyHtml = renderToStaticMarkup(
        React.createElement(BlockRenderer, { blocks: policyBlocks, pageTitle: 'Privacy Policy' }),
      )
      assert.ok(policyHtml.includes('Last Updated: December 2026 • LOVIXA COSMETIC'))
      assert.ok(policyHtml.includes('1. Intro'))

      const genericHtml = renderToStaticMarkup(
        React.createElement(BlockRenderer, {
          blocks: [...genericBlocks, { blockType: 'futureUnknownBlock', anchorId: 'x' }],
          pageTitle: 'Botanical Guide',
        }),
      )
      assert.ok(genericHtml.includes('Botanical Guide'))
      assert.ok(genericHtml.includes('Step 1'))
    })
  })
})
