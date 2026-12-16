import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../../src/payload.config'
import { CORE_CMS_PAGE_SLUGS } from '../../src/lib/cms/slug'
import { planPageMigration } from '../../src/lib/cms/pages-migration'
import type { PageBlockData, PageDocument } from '../../src/lib/cms/pages-utils'

const isDryRun = process.argv.includes('--dry-run')
const LOCALES = ['en', 'es', 'de', 'fr', 'ar', 'hi', 'gu', 'ja'] as const

const NON_CONTENT_KEYS = new Set([
  'id',
  'blockType',
  'blockName',
  'anchorId',
  'variant',
  'imagePosition',
  'enableCategoryFilter',
  'showPolicyNavigation',
  'iconType',
  'category',
  'platform',
  'value',
  'image',
  'showcaseImage',
  'imageUrl',
  'showcaseImageUrl',
  'primaryButtonLink',
  'secondaryButtonLink',
  'buttonLink',
  'linkUrl',
  'parentBreadcrumbLink',
  'url',
  'phone',
  'email',
  'whatsappNumber',
])

function blockHasTextForLocale(value: unknown, targetLocale: string, isParentLocalized = false): boolean {
  if (typeof value === 'string') {
    return isParentLocalized ? value.trim().length > 0 : false
  }
  if (Array.isArray(value)) {
    return value.some((item) => blockHasTextForLocale(item, targetLocale, isParentLocalized))
  }
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>
    // Detect Payload `locale: 'all'` map `{ en: ..., es: ... }`
    const keys = Object.keys(obj)
    const isLocaleMap =
      keys.length > 0 && keys.every((k) => (LOCALES as readonly string[]).includes(k))
    if (isLocaleMap) {
      const val = obj[targetLocale]
      if (typeof val === 'string') return val.trim().length > 0
      if (val && typeof val === 'object') {
        // RichText object under a locale key
        return JSON.stringify(val).includes('"text"')
      }
      return false
    }

    for (const [k, v] of Object.entries(obj)) {
      if (NON_CONTENT_KEYS.has(k)) continue
      if (blockHasTextForLocale(v, targetLocale, isParentLocalized)) return true
    }
  }
  return false
}

async function migrateAllPagesToBlocks() {
  console.log(`🚀 Starting all-pages blocks migration${isDryRun ? ' (DRY RUN)' : ''}...`)
  const payload = await getPayload({ config })

  const localeReport: Record<string, { populated: string[]; empty: string[] }> = {}

  for (const slug of CORE_CMS_PAGE_SLUGS) {
    const [publishedRes, draftRes] = await Promise.all([
      payload.find({
        collection: 'pages',
        where: { slug: { equals: slug } },
        sort: '-updatedAt',
        depth: 0,
        limit: 1,
        draft: false,
        locale: 'en',
        overrideAccess: true,
      }),
      payload.find({
        collection: 'pages',
        where: { slug: { equals: slug } },
        sort: '-updatedAt',
        depth: 0,
        limit: 1,
        draft: true,
        locale: 'en',
        overrideAccess: true,
      }),
    ])

    const publishedDoc = (publishedRes.docs?.[0] as unknown as Partial<PageDocument>) || null
    const draftDoc = (draftRes.docs?.[0] as unknown as Partial<PageDocument>) || null
    const targetDoc = publishedDoc || draftDoc

    const plan = planPageMigration({ slug, publishedDoc, draftDoc })

    if (plan.action === 'skip') {
      if (plan.reason === 'not-found') {
        console.log(`⚠️  [${slug}] Page not found. Skipping.`)
      } else {
        console.log(
          `✓ [${slug}] Already has ${plan.existingBlockCount} block(s) in layout. Skipping to preserve admin edits.`,
        )
      }
    } else {
      console.log(`📦 [${slug}] Built ${plan.layout.length} block(s):`)
      plan.layout.forEach((b, idx) => {
        console.log(`   ${idx + 1}. ${b.blockType} (anchorId: #${b.anchorId || 'none'})`)
      })

      if (!isDryRun) {
        await payload.update({
          collection: 'pages',
          id: targetDoc!.id!,
          locale: 'en',
          draft: false,
          disableTransaction: true,
          data: {
            layout: plan.layout,
            _status: 'published',
          } as any,
          context: {
            skipRevalidate: true,
          },
        })
        console.log(`   ✅ Migrated [${slug}] (locale: en, _status: published).`)
      }
    }

    // Inspect localized block content across all configured locales via `locale: 'all'`
    const allLocaleRes = await payload.find({
      collection: 'pages',
      where: { slug: { equals: slug } },
      depth: 0,
      limit: 1,
      draft: false,
      locale: 'all' as any,
      fallbackLocale: false as any,
      overrideAccess: true,
    })
    const allDoc = allLocaleRes.docs?.[0] as unknown as { layout?: PageBlockData[] } | undefined
    const layout = Array.isArray(allDoc?.layout) ? allDoc!.layout! : []
    const populated: string[] = []
    const empty: string[] = []
    for (const loc of LOCALES) {
      const hasContent = layout.some((block) => blockHasTextForLocale(block, loc))
      if (hasContent) populated.push(loc)
      else empty.push(loc)
    }
    localeReport[slug] = { populated, empty }
  }

  console.log('\n🌐 Locale Content Audit (fallbackLocale: false):')
  for (const [slug, report] of Object.entries(localeReport)) {
    console.log(
      `   - ${slug}: populated=[${report.populated.join(', ') || 'none'}] | empty=[${report.empty.join(', ') || 'none'}]`,
    )
  }

  console.log(`\n🎉 Migration run complete${isDryRun ? ' (DRY RUN)' : ''}.`)
  process.exit(0)
}

migrateAllPagesToBlocks().catch((err) => {
  console.error('❌ Migration failed:', err)
  process.exit(1)
})
