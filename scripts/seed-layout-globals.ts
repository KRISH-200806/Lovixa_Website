import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import {
  buildMissingGlobalPatch,
  LAYOUT_GLOBAL_DEFAULTS,
} from '../src/lib/cms/seed-layout-defaults'

async function seedLayoutGlobals() {
  console.log('🌱 Idempotent Layout Globals Seed (announcement-bar, header, footer)...')

  const payload = await getPayload({ config })
  const slugs = Object.keys(LAYOUT_GLOBAL_DEFAULTS) as Array<keyof typeof LAYOUT_GLOBAL_DEFAULTS>

  for (const slug of slugs) {
    const existing = (await payload.findGlobal({
      slug,
      depth: 0,
      overrideAccess: true,
    })) as unknown as Record<string, unknown> | null

    const patch = buildMissingGlobalPatch(existing, LAYOUT_GLOBAL_DEFAULTS[slug])
    const keys = Object.keys(patch)

    if (keys.length === 0) {
      console.log(`  ✓ Global "${slug}": all fields already populated — skipped (no admin values overwritten).`)
      continue
    }

    await payload.updateGlobal({
      slug,
      data: patch as never,
      overrideAccess: true,
    })
    console.log(`  ✓ Global "${slug}": seeded ${keys.length} missing field(s) [${keys.join(', ')}].`)
  }

  console.log('✅ Layout globals seed complete.')
  process.exit(0)
}

seedLayoutGlobals().catch((err) => {
  console.error('❌ Layout globals seed failed:', err)
  process.exit(1)
})
