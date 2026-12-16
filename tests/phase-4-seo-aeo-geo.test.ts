import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import robots from '../src/app/robots'
import { BlockRenderer } from '../src/components/blocks/BlockRenderer'
import { PageHeaderBanner } from '../src/components/common/PageHeaderBanner'
import { LovixaRealExperience } from '../src/components/home/LovixaRealExperience'
import {
  buildAnnouncementBarPhase4Patch,
  buildBlogPostPhase4Patch,
  buildHomepagePhase4Patch,
  buildPagePhase4Patch,
  buildProductPhase4Patch,
  buildSeoSettingsPhase4Patch,
} from '../src/lib/cms/phase-4-migration'
import { JsonLd } from '../src/lib/seo/jsonld'
import { generateHowToJsonLd } from '../src/lib/seo/schema'
import {
  validateSeoDescriptionLength,
  validateSeoTitleLength,
} from '../src/lib/seo/validation'

function readWorkspaceFile(relPath: string): string {
  return readFileSync(path.resolve(process.cwd(), relPath), 'utf8')
}

describe('Phase 4 SEO, AEO, GEO & Claims Safety', () => {
  it('escapes < safely inside centralized <JsonLd /> component and omits raw scripts on routes', () => {
    const html = renderToStaticMarkup(
      React.createElement(JsonLd, {
        data: [null, { '@type': 'WebPage', name: 'Test </script><script>alert(1)</script>' }, false],
      }),
    )
    assert.equal(html.includes('</script><script>'), false)
    assert.ok(html.includes('\\u003c/script>'))

    const homeSrc = readWorkspaceFile('src/app/(store)/page.tsx')
    assert.equal(homeSrc.includes('BlogPosting'), false, 'Homepage must not emit BlogPosting')
    assert.equal(homeSrc.includes('generateWebPageJsonLd'), true)
    assert.equal(homeSrc.includes('<JsonLd'), true)

    for (const file of [
      'src/app/(store)/page.tsx',
      'src/app/(store)/products/page.tsx',
      'src/app/(store)/products/[slug]/page.tsx',
      'src/app/(store)/collections/[slug]/page.tsx',
      'src/app/(store)/blog/page.tsx',
      'src/app/(store)/blog/[slug]/page.tsx',
      'src/components/blocks/CmsPageShell.tsx',
    ]) {
      const src = readWorkspaceFile(file)
      assert.equal(
        src.includes('dangerouslySetInnerHTML'),
        false,
        `${file} must render JSON-LD via <JsonLd />, not raw dangerouslySetInnerHTML`,
      )
    }
  })

  it('enforces <= 60 char meta title and <= 155 char meta description validation', () => {
    assert.equal(validateSeoTitleLength('LOVIXA COSMETIC | Botanical Shampoo & Hair Oil'), true)
    assert.notEqual(validateSeoTitleLength('X'.repeat(61)), true)
    assert.equal(validateSeoDescriptionLength('A'.repeat(155)), true)
    assert.notEqual(validateSeoDescriptionLength('A'.repeat(156)), true)
  })

  it('renders all 6 new AEO/GEO blocks cleanly and hides TODO E-E-A-T placeholders', () => {
    const html = renderToStaticMarkup(
      React.createElement(BlockRenderer, {
        blocks: [
          {
            blockType: 'quickSummary',
            anchorId: 'in-short',
            eyebrow: 'IN SHORT',
            heading: 'What Does LOVIXA Make?',
            summaryText: 'Botanical-rich shampoo and cold-pressed hair oil in India.',
            highlights: [{ text: 'Sulfate-Free' }],
          },
          {
            blockType: 'definitionBox',
            anchorId: 'definition',
            termHeading: 'What Is Scalp Conditioning?',
            definition: 'Pre-wash lipid application prior to mild cleansing.',
          },
          {
            blockType: 'structuredList',
            anchorId: 'ritual-steps',
            listType: 'steps',
            heading: 'How To Use',
            items: [
              { title: 'Oil Roots', description: 'Apply 4–5 drops.' },
              { title: 'Cleanse', description: 'Wash with mild shampoo.' },
            ],
          },
          {
            blockType: 'comparisonTable',
            anchorId: 'compare',
            heading: 'Compare Formulas',
            columns: [{ label: 'Shampoo' }, { label: 'Hair Oil' }],
            rows: [{ label: 'Size', cells: [{ value: '200ml' }, { value: '100ml' }] }],
          },
          {
            blockType: 'audienceFit',
            anchorId: 'fit',
            heading: 'Who Is This For?',
            bestForItems: [{ text: 'Untreated natural hair' }],
            whenToUseItems: [{ text: '2–3x weekly' }],
            notSuitableNote: 'Not intended for keratin-treated hair.',
          },
          {
            blockType: 'eeatCredibility',
            anchorId: 'eeat',
            heading: 'Origin',
            founderNote: { note: 'TODO: Real founder bio' },
            sourcingSummary: 'Botanical extracts.',
            manufacturingOrigin: 'Surat, Gujarat.',
          },
        ],
      }),
    )

    assert.ok(html.includes('id="in-short"'))
    assert.ok(html.includes('What Is Scalp Conditioning?'))
    assert.ok(html.includes('<table'))
    assert.ok(html.includes('Untreated natural hair'))
    assert.ok(html.includes('Surat, Gujarat.'))
    assert.equal(html.includes('TODO:'), false, 'TODO placeholder text must stay hidden')
  })

  it('emits HowTo JSON-LD only for >= 2 valid steps', () => {
    assert.equal(
      generateHowToJsonLd({
        name: 'Single Step',
        description: 'Not enough steps',
        url: '/test',
        steps: [{ name: 'Step 1', text: 'Only one.' }],
      }),
      null,
    )

    const valid = generateHowToJsonLd({
      name: 'Two-Step Care',
      description: 'Pre-wash oil then mild shampoo',
      url: '/products/lovixa-hair-care-duo',
      steps: [
        { name: 'Oil', text: 'Massage oil into scalp.' },
        { name: 'Wash', text: 'Wash with rosemary shampoo.' },
      ],
    })
    assert.equal(valid?.['@type'], 'HowTo')
    assert.equal(valid?.step.length, 2)
  })

  it('allows AI crawlers in robots.txt while protecting private utility paths', () => {
    const res = robots()
    const rules = Array.isArray(res.rules) ? res.rules : [res.rules]
    const agents = rules.map((r) => r.userAgent)
    for (const bot of [
      'OAI-SearchBot',
      'PerplexityBot',
      'ChatGPT-User',
      'ClaudeBot',
      'GPTBot',
      'Google-Extended',
    ]) {
      assert.equal(agents.includes(bot), true, `Missing AI crawler rule for ${bot}`)
    }
    const gptRule = rules.find((r) => r.userAgent === 'GPTBot')
    assert.ok(Array.isArray(gptRule?.disallow) && gptRule?.disallow.includes('/checkout'))
    assert.ok(Array.isArray(gptRule?.disallow) && gptRule?.disallow.includes('/seo-report'))
  })

  it('hides LovixaRealExperience completely when CMS reels array is empty', () => {
    const html = renderToStaticMarkup(
      React.createElement(LovixaRealExperience, {
        data: { heading: 'Real Rituals', reels: [] },
      }),
    )
    assert.equal(html, '')
  })

  it('keeps PageHeaderBanner <h1> free of duplicated highlightTitle text', () => {
    const html = renderToStaticMarkup(
      React.createElement(PageHeaderBanner, {
        breadcrumbs: [{ label: 'FAQs' }],
        title: 'Frequently Asked Questions',
        highlightTitle: 'Frequently Asked Questions',
      }),
    )
    const h1Matches = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/g) || []
    assert.equal(h1Matches.length, 1)
    assert.equal(h1Matches[0].includes('Frequently Asked QuestionsFrequently Asked Questions'), false)
    assert.equal(html.includes('<p'), false, 'Duplicate highlightTitle paragraph should be suppressed')
  })

  it('runs all Phase 4 migration patch builders idempotently (pass 2 yields zero changes)', () => {
    const seoDoc = {
      siteTitle: 'LOVIXA COSMETIC | Pure Botanical Hair Wellness',
      canonicalBaseUrl: 'https://lovixacosmetic.com',
    }
    const seo1 = buildSeoSettingsPhase4Patch(seoDoc)
    assert.ok(seo1.changes.length > 0)
    const seo2 = buildSeoSettingsPhase4Patch({ ...seoDoc, ...seo1.patch })
    assert.equal(seo2.changes.length, 0)

    const homeDoc = {
      heroSlides: [{ heading: 'Embrace Your Natural Beauty', highlightHeading: 'Everyday Hair Care Essentials' }],
      heroTrustPillars: [{ title: 'Dermatologist Tested', desc: 'Gentle on Sensitive Scalp' }],
      realExperience: { reels: [{ customerName: 'Priya S., Mumbai' }] },
    }
    const home1 = buildHomepagePhase4Patch(homeDoc)
    assert.ok(home1.changes.length > 0)
    const home2 = buildHomepagePhase4Patch({ ...homeDoc, ...home1.patch })
    assert.equal(home2.changes.length, 0)

    const annDoc = { messages: [{ text: '100% PURE BOTANICAL', highlight: '100% BOTANICAL' }] }
    const ann1 = buildAnnouncementBarPhase4Patch(annDoc)
    assert.ok(ann1.changes.length > 0)
    assert.equal(buildAnnouncementBarPhase4Patch({ ...annDoc, ...ann1.patch }).changes.length, 0)

    const prodDoc = {
      slug: 'lovixa-shampoo',
      seo: { metaTitle: 'LOVIXA Shampoo (200ml) — Botanical Hair Cleanser | LOVIXA COSMETIC' },
      batchResultsHeading: '21-Day Routine & Batch Testing Notes',
      batchResultsSource: 'Source: LOVIXA Surat Formulation Lab Notes (2026)',
      benefits: [{ claim: 'Balanced scalp-friendly pH formulation' }],
    }
    const prod1 = buildProductPhase4Patch(prodDoc)
    assert.ok(prod1.changes.length > 0)
    assert.equal(buildProductPhase4Patch({ ...prodDoc, ...prod1.patch }).changes.length, 0)

    const blogDoc = {
      slug: 'the-complete-ayurvedic-hair-ritual-step-by-step',
      seo: { metaTitle: 'The Complete Ayurvedic Hair Ritual — Two-Step Protocol by LOVIXA' },
    }
    const blog1 = buildBlogPostPhase4Patch(blogDoc)
    assert.ok(blog1.changes.length > 0)
    assert.equal(buildBlogPostPhase4Patch({ ...blogDoc, ...blog1.patch }).changes.length, 0)

    const pageDoc = {
      slug: 'about',
      layout: [{ blockType: 'heroBanner', title: 'About' }],
    }
    const page1 = buildPagePhase4Patch(pageDoc)
    const page2 = buildPagePhase4Patch({ ...pageDoc, ...page1.patch })
    assert.equal(page2.changes.length, 0)
  })
})
