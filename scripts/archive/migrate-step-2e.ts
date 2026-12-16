import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../../src/payload.config'
import {
  ARCHIVE_PAGE_DEFAULTS_MAP,
  buildArchivePageMigrationData,
  buildBlogSettingsStep2EPatch,
  buildUiCopyStep2EPatch,
} from '../../src/lib/cms/archive-cms'

const isDryRun = process.argv.includes('--dry-run')

async function run() {
  const payload = await getPayload({ config })

  console.log(`=== Step 2E Archives, Blog Settings & UI Copy Migration (${isDryRun ? 'DRY RUN' : 'APPLY'}) ===`)

  // 1. Archive pages: 'products' and 'blog' (default locale 'en')
  for (const slug of ['products', 'blog'] as const) {
    const res = await payload.find({
      collection: 'pages',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
      draft: true,
      locale: 'en',
      overrideAccess: true,
    })

    const existing = res.docs?.[0] as Record<string, any> | undefined
    const defaults = ARCHIVE_PAGE_DEFAULTS_MAP[slug]
    const plan = buildArchivePageMigrationData(existing, defaults)

    if (plan.action === 'skip') {
      console.log(`[PAGE] ${slug}: skipped (already populated)`)
      continue
    }

    if (plan.action === 'create') {
      if (!isDryRun) {
        await payload.create({
          collection: 'pages',
          data: plan.data as any,
          locale: 'en',
          context: { skipRevalidate: true, allowArchivePageSeed: true },
          overrideAccess: true,
        })
      }
      console.log(`[PAGE] ${slug}: ${isDryRun ? 'would create' : 'created'} archive page doc`)
      continue
    }

    if (!isDryRun && existing?.id) {
      await payload.update({
        collection: 'pages',
        id: existing.id,
        data: plan.data as any,
        locale: 'en',
        context: { skipRevalidate: true },
        overrideAccess: true,
      })
    }
    console.log(
      `[PAGE] ${slug}: ${isDryRun ? 'would update' : 'updated'} [${Object.keys(plan.data).join(', ')}]`,
    )
  }

  // 2. Verify existing blog post categories remain untouched
  const postsRes = await payload.find({
    collection: 'blog-posts',
    limit: 100,
    depth: 0,
    overrideAccess: true,
  })
  const postCategoriesSummary = (postsRes.docs as Array<Record<string, any>>).map(
    (p) => `${p.slug}:${p.category}`,
  )
  console.log(`[BLOG-POSTS] ${postsRes.docs.length} existing posts categories: [${postCategoriesSummary.join(', ')}]`)

  // 3. BlogSettings global
  const blogSettingsDoc = (await payload.findGlobal({
    slug: 'blog-settings',
    depth: 0,
    overrideAccess: true,
  })) as Record<string, any>
  const blogSettingsPatch = buildBlogSettingsStep2EPatch(blogSettingsDoc)
  const bsKeys = Object.keys(blogSettingsPatch)
  if (bsKeys.length === 0) {
    console.log('[BLOG-SETTINGS] skipped (already populated)')
  } else {
    if (!isDryRun) {
      await payload.updateGlobal({
        slug: 'blog-settings',
        data: blogSettingsPatch,
        context: { skipRevalidate: true },
        overrideAccess: true,
      })
    }
    console.log(`[BLOG-SETTINGS] ${isDryRun ? 'would populate' : 'populated'} [${bsKeys.join(', ')}]`)
  }

  // 4. UiCopy global
  const uiCopyDoc = (await payload.findGlobal({
    slug: 'ui-copy',
    depth: 0,
    overrideAccess: true,
  })) as Record<string, any>
  const uiCopyPatch = buildUiCopyStep2EPatch(uiCopyDoc)
  const ucKeys = Object.keys(uiCopyPatch)
  if (ucKeys.length === 0) {
    console.log('[UI-COPY] skipped (already populated)')
  } else {
    if (!isDryRun) {
      await payload.updateGlobal({
        slug: 'ui-copy',
        data: uiCopyPatch,
        context: { skipRevalidate: true },
        overrideAccess: true,
      })
    }
    console.log(`[UI-COPY] ${isDryRun ? 'would populate' : 'populated'} [${ucKeys.join(', ')}]`)
  }

  console.log('=== Step 2E Migration complete ===')
  process.exit(0)
}

run().catch((err) => {
  console.error('Migration failed:', err)
  process.exit(1)
})
