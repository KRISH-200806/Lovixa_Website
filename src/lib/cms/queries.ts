import { unstable_cache } from 'next/cache'
import {
  CMS_CACHE_REVALIDATE_SECONDS,
  globalTag,
} from '@/lib/cms/cache-tags'
import { getPayloadCached } from '@/lib/cms/get-payload-cached'

export async function getStoreSettings() {
  return unstable_cache(
    async () => {
      try {
        const payload = await getPayloadCached()
        return await payload.findGlobal({ slug: 'store-settings', depth: 1 })
      } catch {
        return null
      }
    },
    ['cms-store-settings'],
    {
      tags: [globalTag('store-settings')],
      revalidate: CMS_CACHE_REVALIDATE_SECONDS,
    },
  )()
}
