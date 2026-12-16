import type { Access, Where } from 'payload'

export type UserWithRole = {
  id?: string | number
  role?: string | null
} | null | undefined

function getUserRole(user: UserWithRole): string {
  return typeof user?.role === 'string' ? user.role : ''
}

/** True when user holds the `admin` role. */
export function isUserAdmin(user: UserWithRole): boolean {
  return Boolean(user && getUserRole(user) === 'admin')
}

/** True when user holds `admin` or `staff` role (orders & store ops). */
export function isUserStaffOrAdmin(user: UserWithRole): boolean {
  const role = getUserRole(user)
  return Boolean(user && (role === 'admin' || role === 'staff'))
}

/** True when user holds `admin`, `editor`, or `staff` role (CMS & leads ops). */
export function isUserAdminOrEditor(user: UserWithRole): boolean {
  const role = getUserRole(user)
  return Boolean(user && (role === 'admin' || role === 'editor' || role === 'staff'))
}

/**
 * Shared API authorization check distinguishing 401 (unauthenticated) vs 403 (insufficient role).
 */
export function authorizeApiUser(
  user: UserWithRole,
  roleCheck: (u: UserWithRole) => boolean,
  forbiddenMessage = 'Forbidden. Insufficient permissions.',
): { authorized: true } | { authorized: false; status: 401 | 403; error: string } {
  if (!user) {
    return { authorized: false, status: 401, error: 'Unauthorized. Authentication required.' }
  }
  if (!roleCheck(user)) {
    return { authorized: false, status: 403, error: forbiddenMessage }
  }
  return { authorized: true }
}

/** Admin-only Payload access check. */
export const isAdmin: Access = ({ req: { user } }) => isUserAdmin(user as UserWithRole)

/** Admin or Store Staff Payload access check. */
export const isAdminOrStaff: Access = ({ req: { user } }) => isUserStaffOrAdmin(user as UserWithRole)

/** Admin, Editor, or Store Staff Payload access check. */
export const isAdminOrEditor: Access = ({ req: { user } }) => isUserAdminOrEditor(user as UserWithRole)

/**
 * Ownership-scoped Payload access check:
 * - Unauthenticated users are rejected.
 * - Elevated roles (`staffRoles`, defaults to `['admin', 'staff']`) get full access.
 * - Regular users/customers are restricted to documents where `[ownerField] === user.id`.
 */
export function isOwner(
  ownerField = 'customer',
  staffRoles: readonly string[] = ['admin', 'staff'],
): Access {
  return ({ req: { user } }) => {
    if (!user) return false
    const role = getUserRole(user as UserWithRole)
    if (staffRoles.includes(role)) return true
    return { [ownerField]: { equals: user.id } }
  }
}

/**
 * Public read access for marketing content and assets served to anonymous site visitors.
 * Same behavior as `read: () => true` — centralized so policy can evolve in one place.
 */
export const publicRead: Access = () => true

/**
 * Authenticated CMS user only (any logged-in user).
 * Same behavior as `read: ({ req: { user } }) => Boolean(user)`.
 */
export const staffOnly: Access = ({ req: { user } }) => Boolean(user)

/**
 * Allow unauthenticated creates (forms, uploads) while keeping reads/writes staff-only when paired with `staffOnly`.
 */
export const publicCreate: Access = () => true

/**
 * Public read that excludes drafts for unauthenticated requests — pair with
 * `versions: { drafts: true }` on any collection/global that should support
 * draft/publish. Logged-in users (admin/preview) still see drafts; anonymous
 * requests (the public frontend, direct REST/GraphQL hits) only ever see
 * `_status: 'published'` docs. This is defense-in-depth for the public API
 * surface — the Local API's default `draft: false` behavior already filters
 * drafts for the frontend's own cached reads. See starter-kit/19-draft-publish-workflow.md.
 */
export const publicReadPublished: Access = ({ req: { user } }) => {
  if (isUserAdminOrEditor(user as UserWithRole)) return true
  return { _status: { equals: 'published' } }
}

/**
 * Public read for Pages collection supporting legacy pre-draft docs (`_status` unset)
 * while strictly blocking `_status: 'draft'` and `isPublished: false` for non-staff users.
 */
export const publicReadPublishedPages: Access = ({ req: { user } }) => {
  if (isUserAdminOrEditor(user as UserWithRole)) return true
  const filter: Where = {
    and: [
      { _status: { not_equals: 'draft' } },
      { isPublished: { not_equals: false } },
    ],
  }
  return filter
}

/**
 * Public read for Products collection: staff (admin/editor/staff) see all,
 * while anonymous/customer requests only ever see `isPublished: true` docs.
 */
export const publicReadPublishedProducts: Access = ({ req: { user } }) => {
  if (isUserAdminOrEditor(user as UserWithRole)) return true
  return { isPublished: { equals: true } }
}

/**
 * Public read for BlogPosts collection: staff (admin/editor/staff) see all,
 * while anonymous/customer requests strictly require BOTH `status === 'published'` AND `isPublished === true`.
 */
export const publicReadPublishedPosts: Access = ({ req: { user } }) => {
  if (isUserAdminOrEditor(user as UserWithRole)) return true
  const filter: Where = {
    and: [
      { status: { equals: 'published' } },
      { isPublished: { equals: true } },
    ],
  }
  return filter
}
