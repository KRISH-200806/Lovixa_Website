import { globalTag } from './cache-tags'

export async function revalidateLayoutGlobal(slug: 'announcement-bar' | 'header' | 'footer') {
  try {
    const { clearStorefrontCache } = await import('./products')
    clearStorefrontCache()
  } catch {}
  try {
    const { revalidatePath, revalidateTag } = await import('next/cache')
    revalidateTag(globalTag(slug))
    revalidateTag('cms-storefront')
    revalidatePath('/', 'layout')
  } catch {}
}
