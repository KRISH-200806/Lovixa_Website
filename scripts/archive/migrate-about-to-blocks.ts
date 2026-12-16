import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../../src/payload.config'
import { planAboutMigration } from '../../src/lib/cms/about-migration'
import type { PageDocument } from '../../src/lib/cms/pages'

const isDryRun = process.argv.includes('--dry-run')

async function migrateAboutToBlocks() {
  console.log(`🚀 Starting About page blocks migration${isDryRun ? ' (DRY RUN)' : ''}...`)
  const payload = await getPayload({ config })

  const [publishedRes, draftRes] = await Promise.all([
    payload.find({
      collection: 'pages',
      where: { slug: { in: ['about', 'our-story'] } },
      sort: '-updatedAt',
      depth: 0,
      limit: 1,
      draft: false,
      locale: 'en',
      overrideAccess: true,
    }),
    payload.find({
      collection: 'pages',
      where: { slug: { in: ['about', 'our-story'] } },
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

  const plan = planAboutMigration({ publishedDoc, draftDoc })

  if (plan.action === 'skip') {
    if (plan.reason === 'not-found') {
      console.log('⚠️  No About page document found (slug "about" or "our-story"). Skipping.')
    } else {
      console.log(
        `✓ About page already has ${plan.existingBlockCount} block(s) in layout. Skipping to preserve admin edits.`,
      )
    }
    process.exit(0)
  }

  console.log(
    `📦 Built ${plan.layout.length} blocks for "${targetDoc!.title}" (slug: ${targetDoc!.slug}):`,
  )
  plan.layout.forEach((b, idx) => {
    console.log(`   ${idx + 1}. ${b.blockType} (anchorId: #${b.anchorId || 'none'})`)
  })

  if (isDryRun) {
    console.log('🧪 Dry run complete — no database writes performed.')
    process.exit(0)
  }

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

  console.log('✅ About page migrated to blocks successfully (locale: en, _status: published).')
  process.exit(0)
}

migrateAboutToBlocks().catch((err) => {
  console.error('❌ Migration failed:', err)
  process.exit(1)
})
