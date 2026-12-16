import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { PAGE_BLOCKS } from '../src/blocks'
import { validateBlockAnchorId } from '../src/blocks/_shared'
import { BlockRenderer } from '../src/components/blocks/BlockRenderer'
import { Pages } from '../src/collections/Pages'
import { buildAboutLayoutFromLegacy, planAboutMigration } from '../src/lib/cms/about-migration'
import { isDraftPreviewAuthorized, resolvePagePreviewAccess } from '../src/lib/cms/preview'
import { ensureUniqueSlug, formatSlug, validatePageSlug } from '../src/lib/cms/slug'

const adminReq = { req: { user: { id: 'a1', role: 'admin', email: 'admin@lovixacosmetic.com' } } } as any
const editorReq = { req: { user: { id: 'e1', role: 'editor', email: 'editor@lovixacosmetic.com' } } } as any
const staffReq = { req: { user: { id: 's1', role: 'staff', email: 'staff@lovixacosmetic.com' } } } as any
const customerReq = { req: { user: { id: 'c1', role: 'customer', email: 'cust@example.com' } } } as any
const anonReq = { req: { user: null } } as any

describe('Step 2C Pages Blocks & About Page Pilot', () => {
  describe('1. Block Config Registry & Anchor ID Validation', () => {
    it('registers all 16 reusable blocks with unique slugs, interfaceNames, labels, and anchorId', () => {
      assert.equal(PAGE_BLOCKS.length, 16)
      const slugs = new Set<string>()
      const interfaces = new Set<string>()

      for (const block of PAGE_BLOCKS) {
        assert.ok(block.slug, 'block must have slug')
        assert.ok(block.interfaceName, `${block.slug} missing interfaceName`)
        assert.ok(block.labels?.singular && block.labels?.plural, `${block.slug} missing labels`)
        assert.equal(slugs.has(block.slug), false, `duplicate block slug: ${block.slug}`)
        assert.equal(
          interfaces.has(block.interfaceName),
          false,
          `duplicate interfaceName: ${block.interfaceName}`,
        )
        slugs.add(block.slug)
        interfaces.add(block.interfaceName)

        const hasAnchor = block.fields.some((f: any) => 'name' in f && f.name === 'anchorId')
        assert.equal(hasAnchor, true, `${block.slug} missing anchorId field`)
      }
    })

    it('enforces URL-safe and page-unique anchorId values', () => {
      const layout = [
        { blockType: 'heroBanner', anchorId: 'hero' },
        { blockType: 'richText', anchorId: 'our-purpose' },
      ]

      assert.equal(validateBlockAnchorId('our-purpose', { data: { layout } }), true)
      assert.equal(validateBlockAnchorId('', { data: { layout } }), true)
      assert.notEqual(validateBlockAnchorId('Our Purpose!', { data: { layout } }), true)
      assert.notEqual(validateBlockAnchorId('bad/anchor', { data: { layout } }), true)

      const duplicateLayout = [
        { blockType: 'heroBanner', anchorId: 'our-purpose' },
        { blockType: 'richText', anchorId: 'our-purpose' },
      ]
      assert.notEqual(
        validateBlockAnchorId('our-purpose', { data: { layout: duplicateLayout } }),
        true,
      )
    })
  })

  describe('2. BlockRenderer Rendering & Unknown Block Fallback', () => {
    it('renders About blocks cleanly and ignores unknown blockType without crashing', () => {
      const blocks = [
        ...buildAboutLayoutFromLegacy(null),
        { blockType: 'totallyUnknownFutureBlock', anchorId: 'mystery', title: 'Should not crash' },
        null as any,
      ]

      const html = renderToStaticMarkup(
        React.createElement(BlockRenderer, { blocks, pageTitle: 'About Us' }),
      )

      assert.ok(html.includes('id="hero"'))
      assert.ok(html.includes('id="our-purpose"'))
      assert.ok(html.includes('id="the-lovixa-difference"'))
      assert.ok(html.includes('id="our-commitments"'))
      assert.ok(html.includes('id="showcase"'))
      assert.ok(html.includes('id="concierge-cta"'))
      assert.ok(html.includes('Beauty Inspired by Nature.'))
      assert.ok(html.includes('Botanical Simplicity'))
      assert.equal(html.includes('Should not crash'), false)
    })

    it('sanitizes unsafe links inside CTA/SplitStory blocks', () => {
      const html = renderToStaticMarkup(
        React.createElement(BlockRenderer, {
          blocks: [
            {
              blockType: 'ctaBanner',
              anchorId: 'cta',
              heading: 'Safe CTA',
              buttonText: 'Click',
              buttonLink: 'javascript:alert(1)',
            },
          ],
        }),
      )
      assert.equal(html.includes('javascript:'), false)
      assert.ok(html.includes('href="/contact"'))
    })
  })

  describe('3. About Migration Idempotency & Content Preservation', () => {
    const legacyAboutDoc = {
      id: 'about-1',
      title: 'About Us (Our Story & Philosophy)',
      slug: 'about',
      badge: 'OUR PHILOSOPHY',
      highlightTitle: 'Thoughtfully Yours.',
      subtitle: 'Pure botanical nourishment.',
      headerImageUrl: '/images/lovixa-story.jpg',
      aboutStory: {
        editorialPurposeBadge: 'OUR PURPOSE',
        editorialHeading: 'Gentle care.',
        editorialText: 'Unhurried botanical approach.',
        storyBadge: 'THE LOVIXA DIFFERENCE',
        storyHeading: 'Formulated for real hair.',
        storyParagraph1: 'Paragraph one.',
        storyParagraph2: 'Paragraph two.',
        storyImageUrl: '/images/about-follower.webp',
        storyButtonText: 'Explore Collection',
        storyButtonLink: '/products',
        storySecondaryButtonText: 'Get in Touch',
        storySecondaryButtonLink: '/contact',
        pillarsBadge: 'OUR COMMITMENTS',
        pillarsHeading: 'What Guides Every Formula',
        pillarsSubtitle: 'Honest beauty care.',
        brandPillars: [
          { iconType: 'leaf' as const, title: 'Pillar 1', desc: 'Desc 1' },
          { iconType: 'shield' as const, title: 'Pillar 2', desc: 'Desc 2' },
        ],
        commitments: [{ title: 'Batch Quality', desc: 'Hand inspected.' }],
        showcaseImageUrl: '/images/about-all-products.webp',
        ctaBadge: 'HERE FOR YOU',
        ctaHeading: 'Questions?',
        ctaSubtitle: 'Ask our concierge.',
        ctaButtonText: 'Contact Concierge',
        ctaButtonLink: '/contact',
      },
    }

    it('converts legacy About fields into ordered blocks without content loss', () => {
      const plan = planAboutMigration({ publishedDoc: legacyAboutDoc, draftDoc: legacyAboutDoc })
      assert.equal(plan.action, 'migrate')
      if (plan.action !== 'migrate') return

      const types = plan.layout.map((b) => b.blockType)
      assert.deepEqual(types, [
        'heroBanner',
        'richText',
        'splitStory',
        'featureGrid',
        'featureGrid',
        'showcaseBanner',
        'ctaBanner',
      ])

      const anchors = plan.layout.map((b) => b.anchorId)
      assert.equal(new Set(anchors).size, anchors.length, 'all migrated anchorIds must be unique')

      assert.equal(plan.layout[0].title, 'About Us (Our Story & Philosophy)')
      assert.equal(plan.layout[1].subheading, 'Unhurried botanical approach.')
      assert.equal((plan.layout[2].paragraphs as any[])[0].text, 'Paragraph one.')
      assert.equal((plan.layout[3].items as any[]).length, 2)
      assert.equal(plan.layout[4].variant, 'compact')
      assert.equal((plan.layout[4].items as any[])[0].title, 'Batch Quality')
      assert.equal(plan.layout[6].buttonLink, '/contact')
    })

    it('is idempotent and never overwrites blocks already edited in published or draft', () => {
      const firstPlan = planAboutMigration({ publishedDoc: legacyAboutDoc })
      assert.equal(firstPlan.action, 'migrate')
      if (firstPlan.action !== 'migrate') return

      // Simulate re-running migration after blocks were saved
      const secondPlan = planAboutMigration({
        publishedDoc: { ...legacyAboutDoc, layout: firstPlan.layout },
      })
      assert.deepEqual(secondPlan, {
        action: 'skip',
        reason: 'layout-already-populated',
        existingBlockCount: firstPlan.layout.length,
      })

      // Simulate admin editing layout in a draft while published layout is still empty
      const draftEditPlan = planAboutMigration({
        publishedDoc: legacyAboutDoc,
        draftDoc: {
          ...legacyAboutDoc,
          layout: [{ blockType: 'heroBanner', anchorId: 'hero', title: 'Admin Draft Edit' }],
        },
      })
      assert.deepEqual(draftEditPlan, {
        action: 'skip',
        reason: 'layout-already-populated',
        existingBlockCount: 1,
      })
    })
  })

  describe('4. Draft Isolation & Admin-Only Preview Security', () => {
    it('enables versions.drafts on Pages and restricts drafts from public, customers, and API', () => {
      assert.ok(Pages.versions && typeof Pages.versions === 'object')
      assert.equal(Boolean((Pages.versions as any).drafts), true)

      const readFn = Pages.access?.read as (args: any) => any
      assert.equal(readFn(adminReq), true)
      assert.equal(readFn(editorReq), true)
      assert.equal(readFn(staffReq), true)

      const expectedPublicFilter = {
        and: [
          { _status: { not_equals: 'draft' } },
          { isPublished: { not_equals: false } },
        ],
      }
      assert.deepEqual(readFn(anonReq), expectedPublicFilter)
      assert.deepEqual(readFn(customerReq), expectedPublicFilter)

      const readVersionsFn = Pages.access?.readVersions as (args: any) => boolean
      assert.equal(readVersionsFn(adminReq), true)
      assert.equal(readVersionsFn(editorReq), true)
      assert.equal(readVersionsFn(customerReq), false)
      assert.equal(readVersionsFn(anonReq), false)
    })

    it('authorizes draft preview strictly for logged-in admin/editor/staff with draftMode enabled', () => {
      assert.equal(isDraftPreviewAuthorized(anonReq.req.user), false)
      assert.equal(isDraftPreviewAuthorized(customerReq.req.user), false)
      assert.equal(isDraftPreviewAuthorized(editorReq.req.user), true)
      assert.equal(isDraftPreviewAuthorized(adminReq.req.user), true)

      assert.equal(resolvePagePreviewAccess({ draftModeEnabled: false, user: adminReq.req.user }), false)
      assert.equal(resolvePagePreviewAccess({ draftModeEnabled: true, user: null }), false)
      assert.equal(resolvePagePreviewAccess({ draftModeEnabled: true, user: customerReq.req.user }), false)
      assert.equal(resolvePagePreviewAccess({ draftModeEnabled: true, user: editorReq.req.user }), true)
      assert.equal(resolvePagePreviewAccess({ draftModeEnabled: true, user: adminReq.req.user }), true)
    })

    it('wires /about to CmsPageShell/BlockRenderer, keeps 308 permanent redirect for /our-story, and registers afterChange/afterDelete revalidation', () => {
      const aboutSrc = readFileSync(path.join(process.cwd(), 'src/app/(store)/about/page.tsx'), 'utf8')
      const shellSrc = readFileSync(path.join(process.cwd(), 'src/components/blocks/CmsPageShell.tsx'), 'utf8')
      const nextConfigSrc = readFileSync(path.join(process.cwd(), 'next.config.mjs'), 'utf8')
      assert.equal(aboutSrc.includes('CmsPageShell'), true)
      assert.equal(shellSrc.includes('BlockRenderer'), true)
      assert.equal(aboutSrc.includes('isVerifiedAdminDraftPreview'), true)
      assert.equal(nextConfigSrc.includes("source: '/our-story'"), true)
      assert.equal(nextConfigSrc.includes("destination: '/about'"), true)

      assert.ok(Array.isArray(Pages.hooks?.afterChange) && Pages.hooks.afterChange.length >= 1)
      assert.ok(Array.isArray(Pages.hooks?.afterDelete) && Pages.hooks.afterDelete.length >= 1)
      assert.ok(Array.isArray(Pages.hooks?.beforeOperation) && Pages.hooks.beforeOperation.length >= 1)
    })
  })

  describe('5. Slug Generation, Validation & Uniqueness', () => {
    it('formats URL-safe slugs and preserves core page slugs unchanged', () => {
      assert.equal(formatSlug('About Us (Our Story & Philosophy)'), 'about-us-our-story-and-philosophy')
      for (const coreSlug of [
        'about',
        'contact',
        'faq',
        'privacy-policy',
        'terms-conditions',
        'shipping-policy',
        'return-refund-policy',
      ]) {
        assert.equal(formatSlug(coreSlug), coreSlug)
        assert.equal(
          validatePageSlug(coreSlug, {
            id: `doc-${coreSlug}`,
            operation: 'update',
            existingDocSlug: coreSlug,
          }),
          true,
        )
      }

      assert.notEqual(validatePageSlug(''), true)
      assert.notEqual(validatePageSlug('About Page'), true)
      assert.notEqual(validatePageSlug('/about'), true)
      assert.notEqual(validatePageSlug('//evil'), true)
    })

    it('guarantees slug uniqueness when colliding with existing slugs', () => {
      const existing = ['about', 'botanical-care', 'botanical-care-2']
      assert.equal(ensureUniqueSlug('New Page', existing), 'new-page')
      assert.equal(ensureUniqueSlug('About', existing), 'about-2')
      assert.equal(ensureUniqueSlug('Botanical Care', existing), 'botanical-care-3')
    })
  })
})
