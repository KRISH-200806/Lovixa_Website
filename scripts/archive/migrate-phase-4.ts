import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../../src/payload.config'
import {
  buildAnnouncementBarPhase4Patch,
  buildBlogPostPhase4Patch,
  buildHomepagePhase4Patch,
  buildPagePhase4Patch,
  buildProductPhase4Patch,
  buildSeoSettingsPhase4Patch,
  type ClaimReplacementRecord,
} from '../../src/lib/cms/phase-4-migration'

async function main() {
  const payload = await getPayload({ config })
  const allChanges: ClaimReplacementRecord[] = []
  let updatedCount = 0

  try {
    // 1. seo-settings
    const seoSettings = await payload.findGlobal({ slug: 'seo-settings', depth: 0 })
    const seoRes = buildSeoSettingsPhase4Patch(seoSettings as any)
    allChanges.push(...seoRes.changes)
    if (Object.keys(seoRes.patch).length > 0) {
      await payload.updateGlobal({ slug: 'seo-settings', data: seoRes.patch as any })
      updatedCount++
    }

    // 2. homepage
    const homepage = await payload.findGlobal({ slug: 'homepage', depth: 0 })
    const homeRes = buildHomepagePhase4Patch(homepage as any)
    allChanges.push(...homeRes.changes)
    if (Object.keys(homeRes.patch).length > 0) {
      await payload.updateGlobal({ slug: 'homepage', data: homeRes.patch as any })
      updatedCount++
    }

    // 3. announcement-bar
    const announcementBar = await payload.findGlobal({ slug: 'announcement-bar', depth: 0 })
    const annRes = buildAnnouncementBarPhase4Patch(announcementBar as any)
    allChanges.push(...annRes.changes)
    if (Object.keys(annRes.patch).length > 0) {
      await payload.updateGlobal({ slug: 'announcement-bar', data: annRes.patch as any })
      updatedCount++
    }

    // 4. products
    const products = await payload.find({ collection: 'products', limit: 100, depth: 0, overrideAccess: true })
    for (const p of products.docs || []) {
      const res = buildProductPhase4Patch(p as any)
      allChanges.push(...res.changes)
      if (Object.keys(res.patch).length > 0) {
        await payload.update({
          collection: 'products',
          id: p.id,
          data: res.patch as any,
          context: { skipRevalidate: true, skipVariantSync: true },
          overrideAccess: true,
        })
        updatedCount++
      }
    }

    // 5. blog-posts
    const blogPosts = await payload.find({ collection: 'blog-posts', limit: 100, depth: 0, overrideAccess: true })
    for (const post of blogPosts.docs || []) {
      const res = buildBlogPostPhase4Patch(post as any)
      allChanges.push(...res.changes)
      if (Object.keys(res.patch).length > 0) {
        await payload.update({
          collection: 'blog-posts',
          id: post.id,
          data: res.patch as any,
          context: { skipRevalidate: true },
          overrideAccess: true,
        })
        updatedCount++
      }
    }

    // 6. pages
    const pages = await payload.find({ collection: 'pages', limit: 100, depth: 0, draft: true, overrideAccess: true })
    for (const pg of pages.docs || []) {
      const res = buildPagePhase4Patch(pg as any)
      allChanges.push(...res.changes)
      if (Object.keys(res.patch).length > 0) {
        await payload.update({
          collection: 'pages',
          id: pg.id,
          data: {
            ...res.patch,
            _status: (pg as any)._status === 'draft' ? 'draft' : 'published',
          } as any,
          draft: (pg as any)._status === 'draft',
          context: { skipRevalidate: true },
          overrideAccess: true,
        })
        updatedCount++
      }
    }

    console.log(JSON.stringify({ updatedDocs: updatedCount, totalChanges: allChanges.length, changes: allChanges }, null, 2))
  } finally {
    await (payload.db as any)?.destroy?.().catch(() => {})
    process.exit(0)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
