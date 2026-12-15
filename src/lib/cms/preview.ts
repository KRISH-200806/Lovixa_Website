import { draftMode, headers } from 'next/headers'
import { getPayloadCached } from '@/lib/cms/get-payload-cached'
import { isUserAdminOrEditor, type UserWithRole } from '@/access/cms'

/** True only for authenticated admin, editor, or staff CMS users. */
export function isDraftPreviewAuthorized(user: UserWithRole): boolean {
  return isUserAdminOrEditor(user)
}

/** Pure predicate used by server pages and unit tests to guard draft rendering. */
export function resolvePagePreviewAccess(args: {
  draftModeEnabled: boolean
  user: UserWithRole
}): boolean {
  return Boolean(args.draftModeEnabled && isDraftPreviewAuthorized(args.user))
}

/**
 * Resolves whether the current request is an authenticated admin/editor draft preview.
 * Never trusts query strings; requires BOTH Next.js draftMode cookie AND verified Payload session.
 */
export async function isVerifiedAdminDraftPreview(): Promise<boolean> {
  try {
    const { isEnabled } = await draftMode()
    if (!isEnabled) return false

    const payload = await getPayloadCached()
    const requestHeaders = await headers()
    const { user } = await payload.auth({ headers: requestHeaders })

    return resolvePagePreviewAccess({
      draftModeEnabled: true,
      user: user as UserWithRole,
    })
  } catch {
    return false
  }
}
