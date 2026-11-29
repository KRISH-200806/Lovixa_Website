import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const HOMEPAGE_META_DESCRIPTION =
  'Shop LOVIXA botanical hair care essentials online in India — Rosemary & Methi Dana Shampoo (200ml), nourishing Hair Oil (100ml), and Hair Care Duo.'

async function syncSeoSettings() {
  const payload = await getPayload({ config })
  const current = await payload.findGlobal({ slug: 'seo-settings' })

  await payload.updateGlobal({
    slug: 'seo-settings',
    data: {
      siteTitle: current?.siteTitle || 'LOVIXA Cosmetic | Herbal Shampoo & Hair Oil Online India',
      defaultMetaDescription: HOMEPAGE_META_DESCRIPTION,
      canonicalBaseUrl: current?.canonicalBaseUrl || 'https://www.lovixacosmetic.com',
    },
  })

  console.log(
    JSON.stringify({
      updated: true,
      defaultMetaDescription: HOMEPAGE_META_DESCRIPTION,
      length: HOMEPAGE_META_DESCRIPTION.length,
    }),
  )
  process.exit(0)
}

syncSeoSettings().catch((err) => {
  console.error('Failed to sync SEO settings:', err)
  process.exit(1)
})
