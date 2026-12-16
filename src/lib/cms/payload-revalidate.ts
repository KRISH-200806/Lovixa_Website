import { revalidateTag } from 'next/cache'
import {
  docTag,
  globalTag,
  listTag,
  sourceTableTag,
} from '@/lib/cms/cache-tags'

export function revalidateGlobalTags(slug: string): void {
  try {
    revalidateTag(globalTag(slug))
    revalidateTag(sourceTableTag(slug))
  } catch {
    /* next/cache unavailable outside App Router */
  }
}

export function revalidateCollectionDocTags(
  collectionSlug: string,
  doc: { id?: unknown; slug?: unknown },
): void {
  try {
    revalidateTag(listTag(collectionSlug))
    revalidateTag(sourceTableTag(collectionSlug))
    const slug = typeof doc.slug === 'string' && doc.slug.trim() ? doc.slug.trim() : ''
    if (slug) revalidateTag(docTag(collectionSlug, slug))
    const idStr = doc.id != null ? String(doc.id) : ''
    if (idStr) {
      revalidateTag(docTag(collectionSlug, idStr))
    }
  } catch {
    /* next/cache unavailable outside App Router */
  }
}
