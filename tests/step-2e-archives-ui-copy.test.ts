import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import {
  BLOG_ARCHIVE_DEFAULTS,
  PRODUCTS_ARCHIVE_DEFAULTS,
  buildArchivePageMigrationData,
  buildBlogSettingsStep2EPatch,
  buildUiCopyStep2EPatch,
  resolveArchivePageData,
} from '../src/lib/cms/archive-cms'
import {
  DEFAULT_BLOG_CATEGORIES,
  DEFAULT_BLOG_SETTINGS,
  normalizeBlogSettings,
  resolveBlogPostCta,
} from '../src/lib/cms/blog-settings-defaults'
import { DEFAULT_UI_COPY, normalizeUiCopy } from '../src/lib/cms/ui-copy-defaults'
import { isReservedPageSlug, validatePageSlug } from '../src/lib/cms/slug'
import { BlogPosts } from '../src/collections/BlogPosts'
import { BlogSettings } from '../src/globals/BlogSettings'
import { UiCopy } from '../src/globals/UiCopy'
import { CartDrawer } from '../src/components/cart/CartDrawer'
import { InvoiceItemThumbnail } from '../src/components/account/InvoiceItemThumbnail'
import { BlogListClient } from '../src/components/blog/BlogListClient'
import { LayoutChromeProvider } from '../src/components/providers/LayoutChromeProvider'

function readWorkspaceFile(relPath: string): string {
  return readFileSync(path.resolve(process.cwd(), relPath), 'utf8')
}

describe('Step 2E Archives, Blog Settings, UI Copy & Cleanup', () => {
  describe('1. Archive Metadata & Banner Fallbacks (/products & /blog)', () => {
    it('falls back to exact defaults when archive page doc is null or empty', () => {
      const prodResolved = resolveArchivePageData(null, PRODUCTS_ARCHIVE_DEFAULTS)
      assert.equal(prodResolved.seo.title, 'Herbal Hair Care Collection | LOVIXA COSMETIC')
      assert.equal(prodResolved.seo.image, '/images/lovixa-hero-banner-model.jpg')
      assert.equal(prodResolved.seo.noIndex, false)
      assert.equal(prodResolved.banner.badge, 'BOTANICAL HAIR CARE')

      const blogResolved = resolveArchivePageData(null, BLOG_ARCHIVE_DEFAULTS)
      assert.equal(
        blogResolved.seo.title,
        'Hair Wellness Journal & Botanical Care Guides | LOVIXA COSMETIC',
      )
      assert.equal(blogResolved.seo.image, '/images/lovixa-og.jpg')
      assert.equal(blogResolved.banner.title, 'The Hair Care Journal,')
    })

    it('prefers CMS heroBanner block and SEO fields over fallbacks when populated', () => {
      const resolved = resolveArchivePageData(
        {
          id: 'p-prod',
          title: 'Custom Products Title',
          slug: 'products',
          layout: [
            {
              blockType: 'heroBanner',
              badge: 'CUSTOM ARCHIVE BADGE',
              title: 'CMS Archive Title',
              highlightTitle: 'CMS Highlight',
              subtitle: 'CMS Subtitle copy',
              imageUrl: '/images/lovixa-duo.jpg',
            },
          ],
          seo: {
            metaTitle: 'CMS Meta Title',
            metaDescription: 'CMS Meta Desc',
            focusKeywords: 'ayurvedic shampoo, botanical oil',
            canonicalUrl: 'https://www.lovixacosmetic.com/products',
            ogImage: '/images/lovixa-shampoo.jpg' as any,
            noIndex: true,
          },
        },
        PRODUCTS_ARCHIVE_DEFAULTS,
      )

      assert.equal(resolved.banner.badge, 'CUSTOM ARCHIVE BADGE')
      assert.equal(resolved.banner.title, 'CMS Archive Title')
      assert.equal(resolved.banner.imageSrc, '/images/lovixa-duo.jpg')
      assert.equal(resolved.seo.title, 'CMS Meta Title')
      assert.equal(resolved.seo.description, 'CMS Meta Desc')
      assert.deepEqual(resolved.seo.keywords, ['ayurvedic shampoo', 'botanical oil'])
      assert.equal(resolved.seo.canonicalUrl, 'https://www.lovixacosmetic.com/products')
      assert.equal(resolved.seo.image, '/images/lovixa-shampoo.jpg')
      assert.equal(resolved.seo.noIndex, true)
    })

    it('keeps products and blog slugs reserved against duplicate creates and [slug] catch-all rendering', () => {
      assert.equal(isReservedPageSlug('products'), true)
      assert.equal(isReservedPageSlug('blog'), true)
      assert.notEqual(validatePageSlug('products', { operation: 'create' }), true)
      assert.notEqual(validatePageSlug('blog', { operation: 'create' }), true)
      assert.equal(
        validatePageSlug('products', {
          id: 'existing-id',
          operation: 'update',
          existingDocSlug: 'products',
        }),
        true,
      )

      const dynamicSlugPageSrc = readWorkspaceFile('src/app/(store)/[slug]/page.tsx')
      assert.equal(dynamicSlugPageSrc.includes('isReservedPageSlug(slug)'), true)
    })
  })

  describe('2. Blog Categories & CTA Card Fallbacks', () => {
    it('normalizes empty BlogSettings to defaults and preserves CMS category tabs', () => {
      assert.deepEqual(normalizeBlogSettings(null), DEFAULT_BLOG_SETTINGS)

      const custom = normalizeBlogSettings({
        allCategoryLabel: 'All Guides',
        categories: [
          { slug: 'scalp-detox', label: 'Scalp Detox' },
          { slug: 'oiling', label: 'Oiling Rituals' },
        ],
      })
      assert.equal(custom.allCategoryLabel, 'All Guides')
      assert.deepEqual(custom.categories, [
        { slug: 'scalp-detox', label: 'Scalp Detox' },
        { slug: 'oiling', label: 'Oiling Rituals' },
      ])
    })

    it('resolves Blog Post CTA card from global defaults and honors enabled per-post overrides', () => {
      const globalCta = {
        eyebrow: 'Global Eyebrow',
        heading: 'Global Heading',
        text: 'Global Subtext',
        buttonLabel: 'Explore',
        buttonLink: '/products',
        shareHeading: 'Share this guide?',
        shareText: 'Send to a friend.',
      }

      assert.deepEqual(
        resolveBlogPostCta({ enabled: false, heading: 'Ignored' }, globalCta),
        globalCta,
      )

      const overridden = resolveBlogPostCta(
        {
          enabled: true,
          heading: 'Custom Post CTA',
          buttonLabel: 'Shop the Duo',
          buttonLink: 'javascript:alert(1)',
        },
        globalCta,
      )
      assert.equal(overridden.eyebrow, 'Global Eyebrow')
      assert.equal(overridden.heading, 'Custom Post CTA')
      assert.equal(overridden.buttonLabel, 'Shop the Duo')
      assert.equal(overridden.buttonLink, '/products')
    })

    it('sets BlogPosts category defaultValue to valid hair-wellness slug', () => {
      const tabsField = BlogPosts.fields.find((f) => f.type === 'tabs') as any
      const articleTab = tabsField?.tabs?.[0]
      const catField = articleTab?.fields?.find((f: any) => f.name === 'category')
      assert.equal(catField?.defaultValue, 'hair-wellness')
      assert.equal(
        DEFAULT_BLOG_CATEGORIES.some((c) => c.slug === 'hair-wellness'),
        true,
      )
    })
  })

  describe('3. Step 2E Migration Idempotency', () => {
    it('creates archive pages when missing, never overwrites existing edits, and skips on pass 2', () => {
      const createPlan = buildArchivePageMigrationData(null, PRODUCTS_ARCHIVE_DEFAULTS)
      assert.equal(createPlan.action, 'create')
      assert.equal(createPlan.data.slug, 'products')
      assert.equal(createPlan.data.layout.length, 1)

      const skipPlan = buildArchivePageMigrationData(createPlan.data, PRODUCTS_ARCHIVE_DEFAULTS)
      assert.equal(skipPlan.action, 'skip')

      const customAdminDoc = {
        ...createPlan.data,
        subtitle: 'Admin custom archive subtitle',
        seo: { ...createPlan.data.seo, metaTitle: 'Admin SEO Title' },
      }
      const preservePlan = buildArchivePageMigrationData(customAdminDoc, PRODUCTS_ARCHIVE_DEFAULTS)
      assert.equal(preservePlan.action, 'skip')
    })

    it('populates BlogSettings and UiCopy idempotently without overwriting edits', () => {
      const bsPatch1 = buildBlogSettingsStep2EPatch({
        postCta: { heading: 'Edited Heading' },
      })
      assert.equal(bsPatch1.postCta.heading, 'Edited Heading')
      assert.equal(bsPatch1.postCta.buttonLabel, 'Shop All Products')
      assert.deepEqual(buildBlogSettingsStep2EPatch(bsPatch1), {})

      const ucPatch1 = buildUiCopyStep2EPatch({
        cart: { emptyTitle: 'Custom Empty Bag Title' },
      })
      assert.equal(ucPatch1.cart.emptyTitle, 'Custom Empty Bag Title')
      assert.equal(ucPatch1.cart.emptyCtaLabel, DEFAULT_UI_COPY.cart.emptyCtaLabel)
      assert.deepEqual(buildUiCopyStep2EPatch(ucPatch1), {})
    })
  })

  describe('4. next/image Replacements, UI Copy, & Metadata Compliance', () => {
    it('renders CartDrawer thumbnails with next/image and UI Copy empty state without raw <img>', () => {
      const cartDrawerSrc = readWorkspaceFile('src/components/cart/CartDrawer.tsx')
      assert.equal(cartDrawerSrc.includes('<img'), false)

      const customUiCopy = normalizeUiCopy({
        cartDrawer: {
          heading: 'Ritual Bag',
          emptyTitle: 'Nothing in bag yet',
        },
      })

      const emptyHtml = renderToStaticMarkup(
        React.createElement(LayoutChromeProvider, {
          uiCopy: customUiCopy,
          children: React.createElement(CartDrawer, { previewOpen: true, previewItems: [] }),
        }),
      )
      assert.equal(emptyHtml.includes('Ritual Bag'), true)
      assert.equal(emptyHtml.includes('Nothing in bag yet'), true)

      const filledHtml = renderToStaticMarkup(
        React.createElement(LayoutChromeProvider, {
          uiCopy: customUiCopy,
          children: React.createElement(CartDrawer, {
            previewOpen: true,
            previewItems: [
              {
                productId: 'p1',
                title: 'LOVIXA Shampoo',
                slug: 'lovixa-shampoo',
                price: 299,
                quantity: 1,
                image: '/images/lovixa-shampoo.jpg',
              },
            ],
          }),
        }),
      )
      assert.equal(filledHtml.includes('alt="LOVIXA Shampoo"'), true)
      assert.equal(filledHtml.includes('<img'), true)
    })

    it('renders InvoiceItemThumbnail using next/image with alt text and fallback when empty', () => {
      const accountSrc = readWorkspaceFile('src/app/(store)/account/page.tsx')
      assert.equal(accountSrc.includes('<img'), false)

      const withImage = renderToStaticMarkup(
        React.createElement(InvoiceItemThumbnail, {
          image: '/images/lovixa-hairoil.jpg',
          title: 'LOVIXA Hair Oil',
        }),
      )
      assert.equal(withImage.includes('alt="LOVIXA Hair Oil"'), true)
      assert.equal(withImage.includes('<img'), true)

      const noImage = renderToStaticMarkup(
        React.createElement(InvoiceItemThumbnail, { title: 'Missing Thumb' }),
      )
      assert.equal(noImage.includes('<svg'), true)
      assert.equal(noImage.includes('<img'), false)
    })

    it('renders BlogListClient with CMS categories and custom banner', () => {
      const html = renderToStaticMarkup(
        React.createElement(BlogListClient, {
          initialPosts: [],
          banner: {
            ...BLOG_ARCHIVE_DEFAULTS.banner,
            badge: 'CMS JOURNAL BADGE',
          },
          blogSettings: {
            ...DEFAULT_BLOG_SETTINGS,
            allCategoryLabel: 'All Guides',
            categories: [{ slug: 'herbal-care', label: 'Herbal Care Tab' }],
          },
        }),
      )
      assert.equal(html.includes('CMS JOURNAL BADGE'), true)
      assert.equal(html.includes('All Guides'), true)
      assert.equal(html.includes('Herbal Care Tab'), true)
    })

    it('enforces noindex on not-found.tsx, Server Component compliance, 308 permanentRedirect on /collections, and revalidation hooks', () => {
      const notFoundSrc = readWorkspaceFile('src/app/(store)/not-found.tsx')
      assert.equal(notFoundSrc.includes("'use client'"), false)
      assert.equal(notFoundSrc.includes('index: false'), true)

      const collectionsSrc = readWorkspaceFile('src/app/(store)/collections/page.tsx')
      assert.equal(collectionsSrc.includes("permanentRedirect('/products')"), true)

      assert.equal(Array.isArray(UiCopy.hooks?.afterChange), true)
      assert.equal(Array.isArray(BlogSettings.hooks?.afterChange), true)
      assert.equal(Array.isArray(BlogPosts.hooks?.afterChange), true)
      assert.equal(Array.isArray(BlogPosts.hooks?.afterDelete), true)
    })
  })
})
