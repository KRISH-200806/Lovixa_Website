import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../../src/payload.config'
import {
  buildCategoryStep2DPatch,
  buildHomepageStep2DPatch,
  buildProductStep2DPatch,
} from '../../src/lib/cms/catalog-migration'

const isDryRun = process.argv.includes('--dry-run')

const FEATURED_SLUG_ORDER = ['lovixa-shampoo', 'lovixa-hair-oil', 'lovixa-hair-care-duo']

async function run() {
  const payload = await getPayload({ config })

  console.log(`=== Step 2D Catalog & Homepage Migration (${isDryRun ? 'DRY RUN' : 'APPLY'}) ===`)

  // 1. Categories
  const categoriesRes = await payload.find({
    collection: 'categories',
    limit: 100,
    depth: 0,
    overrideAccess: true,
  })

  for (const cat of categoriesRes.docs as Array<Record<string, any>>) {
    const patch = buildCategoryStep2DPatch(cat)
    const keys = Object.keys(patch)
    if (keys.length === 0) {
      console.log(`[CATEGORY] ${cat.slug}: skipped (already populated)`)
      continue
    }
    if (!isDryRun) {
      await payload.update({
        collection: 'categories',
        id: cat.id,
        data: patch,
        context: { skipRevalidate: true },
        overrideAccess: true,
      })
    }
    console.log(`[CATEGORY] ${cat.slug}: ${isDryRun ? 'would populate' : 'populated'} [${keys.join(', ')}]`)
  }

  // 2. Products
  const productsRes = await payload.find({
    collection: 'products',
    limit: 100,
    depth: 0,
    overrideAccess: true,
  })

  const productIdBySlug: Record<string, string> = {}
  for (const p of productsRes.docs as Array<Record<string, any>>) {
    if (typeof p.slug === 'string' && p.id) {
      productIdBySlug[p.slug] = String(p.id)
    }
  }

  const featuredProductIds: string[] = []
  for (const slug of FEATURED_SLUG_ORDER) {
    if (productIdBySlug[slug]) featuredProductIds.push(productIdBySlug[slug])
  }

  for (const p of productsRes.docs as Array<Record<string, any>>) {
    const patch = buildProductStep2DPatch(p, productIdBySlug)
    const keys = Object.keys(patch)
    const merged = { ...p, ...patch }
    const stillEmpty: string[] = []
    if (!merged.takeaway) stillEmpty.push('takeaway')
    if (!merged.bestFor) stillEmpty.push('bestFor')
    if (!merged.cadence) stillEmpty.push('cadence')
    if (!Array.isArray(merged.batchResults) || merged.batchResults.length === 0) {
      stillEmpty.push('batchResults')
    }
    if (!Array.isArray(merged.trustIcons) || merged.trustIcons.length === 0) {
      stillEmpty.push('trustIcons')
    }
    if (!Array.isArray(merged.formulaComparison) || merged.formulaComparison.length === 0) {
      stillEmpty.push('formulaComparison')
    }

    if (keys.length === 0) {
      console.log(
        `[PRODUCT] ${p.slug} (${p.title}): skipped (${
          stillEmpty.length > 0 ? `empty: ${stillEmpty.join(', ')}` : 'all Step 2D fields populated'
        })`,
      )
      continue
    }

    if (!isDryRun) {
      await payload.update({
        collection: 'products',
        id: p.id,
        data: patch,
        context: { skipVariantSync: true, skipRevalidate: true },
        overrideAccess: true,
      })
    }

    console.log(
      `[PRODUCT] ${p.slug} (${p.title}): ${isDryRun ? 'would populate' : 'populated'} [${keys.join(', ')}]${
        stillEmpty.length > 0 ? ` | still empty: [${stillEmpty.join(', ')}]` : ''
      }`,
    )
  }

  // 3. Homepage global
  const homepageDoc = (await payload.findGlobal({
    slug: 'homepage',
    depth: 0,
    overrideAccess: true,
  })) as Record<string, any>

  const homepagePatch = buildHomepageStep2DPatch(homepageDoc, featuredProductIds)
  const hpKeys = Object.keys(homepagePatch)
  if (hpKeys.length === 0) {
    console.log('[HOMEPAGE] skipped (all Step 2D fields already populated)')
  } else {
    if (!isDryRun) {
      await payload.updateGlobal({
        slug: 'homepage',
        data: homepagePatch,
        context: { skipRevalidate: true },
        overrideAccess: true,
      })
    }
    console.log(`[HOMEPAGE] ${isDryRun ? 'would populate' : 'populated'} [${hpKeys.join(', ')}]`)
  }

  console.log('=== Migration complete ===')
  process.exit(0)
}

run().catch((err) => {
  console.error('Migration failed:', err)
  process.exit(1)
})
