export type RedirectCollectionSlug = 'products' | 'pages' | 'blog-posts' | 'categories'

export function buildCollectionRoutePath(collection: RedirectCollectionSlug, slug: string): string {
  const clean = slug.trim().replace(/^\/+|\/+$/g, '')
  if (!clean) return '/'
  switch (collection) {
    case 'products':
      return `/products/${clean}`
    case 'categories':
      return `/collections/${clean}`
    case 'blog-posts':
      return `/blog/${clean}`
    case 'pages':
      return clean === 'home' ? '/' : `/${clean}`
  }
}

export interface ExistingRedirectRecord {
  id: string | number
  from?: string | null
  to?: {
    type?: 'reference' | 'custom' | string | null
    url?: string | null
    reference?: {
      relationTo?: string | null
      value?: string | number | { id?: string | number; slug?: string | null } | null
    } | null
  } | null
}

export interface SlugRedirectPlan {
  deleteIds: Array<string | number>
  updateIds: Array<string | number>
  upsertFromOld: 'create' | 'update' | 'skip'
  existingOldRedirectId?: string | number
}

function getRedirectTargetId(rec: ExistingRedirectRecord): string | null {
  const val = rec.to?.reference?.value
  if (val == null) return null
  if (typeof val === 'object') {
    return val.id != null ? String(val.id) : null
  }
  return String(val)
}

function getRedirectTargetPath(
  rec: ExistingRedirectRecord,
  collection: RedirectCollectionSlug,
  oldPath: string,
  docId: string,
): string | null {
  if (rec.to?.type === 'custom' && typeof rec.to.url === 'string') {
    return rec.to.url.trim()
  }
  if (rec.to?.type === 'reference' && rec.to.reference?.relationTo === collection) {
    const targetId = getRedirectTargetId(rec)
    if (targetId && targetId === docId) {
      return oldPath
    }
    const val = rec.to.reference.value
    if (val && typeof val === 'object' && typeof val.slug === 'string') {
      return buildCollectionRoutePath(collection, val.slug)
    }
  }
  return null
}

/**
 * Computes pure redirect mutations when a published document's slug changes from `oldPath` -> `newPath`:
 * - Reclaims `newPath` if a previous redirect used `from === newPath` (prevents A->B then B->A loops).
 * - Updates any existing chain entries pointing to `oldPath` (or the same docId) to point straight to `newPath` (A->B + B->C => A->C).
 * - Creates or updates `oldPath -> newPath` without creating duplicates.
 */
export function planSlugChangeRedirectOps(params: {
  collection: RedirectCollectionSlug
  docId: string
  oldPath: string
  newPath: string
  existingRedirects: ExistingRedirectRecord[]
}): SlugRedirectPlan {
  const { collection, docId, oldPath, newPath, existingRedirects } = params
  if (!oldPath || !newPath || oldPath === newPath) {
    return { deleteIds: [], updateIds: [], upsertFromOld: 'skip' }
  }

  const deleteIds: Array<string | number> = []
  const updateIds: Array<string | number> = []
  let existingOldRedirectId: string | number | undefined

  for (const rec of existingRedirects) {
    const from = typeof rec.from === 'string' ? rec.from.trim() : ''
    if (!from) continue

    // 1. Remove any stale redirect whose source matches the active newPath (prevents loops)
    if (from === newPath) {
      deleteIds.push(rec.id)
      continue
    }

    // 2. Existing redirect starting at oldPath -> update target cleanly instead of duplicating
    if (from === oldPath) {
      existingOldRedirectId = rec.id
      continue
    }

    // 3. Chain collapse: any prior redirect pointing at oldPath (custom URL or same doc ref) -> point to newPath
    const targetPath = getRedirectTargetPath(rec, collection, oldPath, docId)
    if (targetPath === oldPath) {
      updateIds.push(rec.id)
    }
  }

  return {
    deleteIds,
    updateIds,
    upsertFromOld: existingOldRedirectId != null ? 'update' : 'create',
    existingOldRedirectId,
  }
}

export function isDocPublishedForRedirect(
  collection: RedirectCollectionSlug,
  doc: Record<string, any> | null | undefined,
): boolean {
  if (!doc) return false
  if (collection === 'pages') {
    return doc._status !== 'draft' && doc.isPublished !== false
  }
  if (collection === 'blog-posts') {
    return doc.status === 'published' && doc.isPublished === true
  }
  if (collection === 'products') {
    return doc.isPublished === true
  }
  // categories do not have draft status
  return true
}

/**
 * Payload `afterChange` helper that records a permanent redirect when a published doc slug changes.
 */
export async function syncSlugChangeRedirect(args: {
  collection: RedirectCollectionSlug
  doc: Record<string, any>
  previousDoc?: Record<string, any> | null
  operation?: string
  req: any
}): Promise<void> {
  const { collection, doc, previousDoc, operation, req } = args
  if (operation !== 'update') return
  if (req?.context?.skipSlugRedirect) return
  if (!req?.payload || !doc?.id) return

  const newSlug = typeof doc.slug === 'string' ? doc.slug.trim() : ''
  const oldSlug = typeof previousDoc?.slug === 'string' ? previousDoc.slug.trim() : ''
  if (!oldSlug || !newSlug || oldSlug === newSlug) return
  if (!isDocPublishedForRedirect(collection, doc)) return

  const oldPath = buildCollectionRoutePath(collection, oldSlug)
  const newPath = buildCollectionRoutePath(collection, newSlug)
  if (!oldPath || !newPath || oldPath === newPath) return

  try {
    const existingRes = await req.payload.find({
      collection: 'redirects',
      limit: 500,
      depth: 0,
      overrideAccess: true,
    })

    const plan = planSlugChangeRedirectOps({
      collection,
      docId: String(doc.id),
      oldPath,
      newPath,
      existingRedirects: (existingRes.docs || []) as ExistingRedirectRecord[],
    })

    const targetPayload = {
      type: 'reference',
      reference: {
        relationTo: collection,
        value: doc.id,
      },
    }

    for (const id of plan.deleteIds) {
      await req.payload.delete({
        collection: 'redirects',
        id,
        overrideAccess: true,
      })
    }

    for (const id of plan.updateIds) {
      await req.payload.update({
        collection: 'redirects',
        id,
        data: { to: targetPayload } as any,
        overrideAccess: true,
      })
    }

    if (plan.upsertFromOld === 'update' && plan.existingOldRedirectId != null) {
      await req.payload.update({
        collection: 'redirects',
        id: plan.existingOldRedirectId,
        data: { from: oldPath, to: targetPayload } as any,
        overrideAccess: true,
      })
    } else if (plan.upsertFromOld === 'create') {
      await req.payload.create({
        collection: 'redirects',
        data: { from: oldPath, to: targetPayload } as any,
        overrideAccess: true,
      })
    }
  } catch (err) {
    console.warn(`[Redirects] Failed syncing ${collection} slug redirect ${oldPath} -> ${newPath}:`, err)
  }
}
