import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import {
  authorizeApiUser,
  isAdmin,
  isAdminOrEditor,
  isOwner,
  isUserAdmin,
  isUserAdminOrEditor,
} from '../src/access/cms'
import { Carts } from '../src/collections/Carts'
import { Orders } from '../src/collections/Orders'
import { Reviews } from '../src/collections/Reviews'
import { KeywordLinks } from '../src/collections/KeywordLinks'
import { Users } from '../src/collections/Users'

const adminReq = { req: { user: { id: 'admin-1', role: 'admin', email: 'admin@lovixacosmetic.com' } } } as any
const staffReq = { req: { user: { id: 'staff-1', role: 'staff', email: 'staff@lovixacosmetic.com' } } } as any
const editorReq = { req: { user: { id: 'editor-1', role: 'editor', email: 'editor@lovixacosmetic.com' } } } as any
const customerAReq = { req: { user: { id: 'cust-a', role: 'customer', email: 'a@example.com' } } } as any
const customerBReq = { req: { user: { id: 'cust-b', role: 'customer', email: 'b@example.com' } } } as any
const anonReq = { req: { user: null } } as any

describe('Step 2A Security & Access Control Hardening', () => {
  describe('1. Reusable Access Helpers (isAdmin, isAdminOrEditor, isOwner)', () => {
    it('isAdmin allows only admin', () => {
      assert.equal(isAdmin(adminReq), true)
      assert.equal(isAdmin(staffReq), false)
      assert.equal(isAdmin(editorReq), false)
      assert.equal(isAdmin(customerAReq), false)
      assert.equal(isAdmin(anonReq), false)
    })

    it('isAdminOrEditor allows admin, editor, and staff while blocking customer and anon', () => {
      assert.equal(isAdminOrEditor(adminReq), true)
      assert.equal(isAdminOrEditor(editorReq), true)
      assert.equal(isAdminOrEditor(staffReq), true)
      assert.equal(isAdminOrEditor(customerAReq), false)
      assert.equal(isAdminOrEditor(anonReq), false)
    })

    it('isOwner scopes records to user.id for non-elevated roles', () => {
      const ownerAccess = isOwner('customer', ['admin', 'staff'])
      assert.equal(ownerAccess(anonReq), false)
      assert.equal(ownerAccess(adminReq), true)
      assert.equal(ownerAccess(staffReq), true)
      assert.deepEqual(ownerAccess(customerAReq), { customer: { equals: 'cust-a' } })
      assert.deepEqual(ownerAccess(editorReq), { customer: { equals: 'editor-1' } })
    })
  })

  describe('2. Carts Collection is Admin-Only', () => {
    it('restricts read, create, update, and delete strictly to admin', () => {
      for (const op of ['read', 'create', 'update', 'delete'] as const) {
        const fn = Carts.access?.[op]
        assert.equal(typeof fn, 'function', `Carts.access.${op} must be defined`)
        if (typeof fn !== 'function') continue

        assert.equal(Boolean(fn(anonReq)), false, `Anon blocked from Carts.${op}`)
        assert.equal(Boolean(fn(customerAReq)), false, `Customer blocked from Carts.${op}`)
        assert.equal(Boolean(fn(staffReq)), false, `Staff blocked from Carts.${op}`)
        assert.equal(Boolean(fn(editorReq)), false, `Editor blocked from Carts.${op}`)
        assert.equal(Boolean(fn(adminReq)), true, `Admin allowed on Carts.${op}`)
      }
    })
  })

  describe('3. Orders Access & Customer Order Isolation (IDOR Protection)', () => {
    it('restricts REST create and delete to admin, update to admin/staff', () => {
      assert.equal(Boolean((Orders.access?.create as any)(anonReq)), false)
      assert.equal(Boolean((Orders.access?.create as any)(customerAReq)), false)
      assert.equal(Boolean((Orders.access?.create as any)(editorReq)), false)
      assert.equal(Boolean((Orders.access?.create as any)(staffReq)), false)
      assert.equal(Boolean((Orders.access?.create as any)(adminReq)), true)

      assert.equal(Boolean((Orders.access?.update as any)(customerAReq)), false)
      assert.equal(Boolean((Orders.access?.update as any)(staffReq)), true)
      assert.equal(Boolean((Orders.access?.update as any)(adminReq)), true)

      assert.equal(Boolean((Orders.access?.delete as any)(staffReq)), false)
      assert.equal(Boolean((Orders.access?.delete as any)(adminReq)), true)
    })

    it('prevents Customer A from reading Customer B orders while allowing owner & admin/staff', () => {
      const readFn = Orders.access?.read as any
      assert.equal(readFn(anonReq), false)
      assert.equal(readFn(adminReq), true)
      assert.equal(readFn(staffReq), true)

      const filterA = readFn(customerAReq)
      const filterB = readFn(customerBReq)
      assert.deepEqual(filterA, { customer: { equals: 'cust-a' } })
      assert.deepEqual(filterB, { customer: { equals: 'cust-b' } })

      // Simulate DB order owned by Customer B evaluated against Customer A's access filter
      const orderOwnedByB = { id: 'ord-999', customer: 'cust-b', orderNumber: 'LVX-2026-9999' }
      const customerACanReadOrderB = orderOwnedByB.customer === filterA.customer.equals
      assert.equal(customerACanReadOrderB, false, 'Customer A must never read Customer B order by ID')
    })
  })

  describe('4. Users Roles & Privilege Escalation Guard', () => {
    it('supports admin, staff, editor, customer and locks admin panel off for customers', () => {
      const roleField = Users.fields.find((f: any) => f.name === 'role') as any
      assert.ok(roleField, 'Users.fields.role must exist')
      const values = (roleField.options || []).map((o: any) => o.value)
      assert.ok(values.includes('admin'))
      assert.ok(values.includes('staff'))
      assert.ok(values.includes('editor'))
      assert.ok(values.includes('customer'))

      assert.equal(Boolean((Users.access?.admin as any)(anonReq)), false)
      assert.equal(Boolean((Users.access?.admin as any)(customerAReq)), false)
      assert.equal(Boolean((Users.access?.admin as any)(editorReq)), true)
      assert.equal(Boolean((Users.access?.admin as any)(staffReq)), true)
      assert.equal(Boolean((Users.access?.admin as any)(adminReq)), true)
    })

    it('prevents customers, staff, editors, and anonymous users from setting or changing role field', () => {
      const roleField = Users.fields.find((f: any) => f.name === 'role') as any
      for (const op of ['create', 'update'] as const) {
        const fn = roleField.access?.[op]
        assert.equal(typeof fn, 'function', `role.access.${op} must be defined`)
        assert.equal(Boolean(fn(anonReq)), false, `Anon cannot set role on ${op}`)
        assert.equal(Boolean(fn(customerAReq)), false, `Customer cannot edit role on ${op}`)
        assert.equal(Boolean(fn(staffReq)), false, `Staff cannot edit role on ${op}`)
        assert.equal(Boolean(fn(editorReq)), false, `Editor cannot edit role on ${op}`)
        assert.equal(Boolean(fn(adminReq)), true, `Admin can edit role on ${op}`)
      }
    })
  })

  describe('5. /api/admin/* Authorization (401 vs 403) & Safeguards', () => {
    it('returns 401 for unauthenticated and 403 for customers on backup & leads endpoints', () => {
      assert.deepEqual(authorizeApiUser(null, isUserAdmin), {
        authorized: false,
        status: 401,
        error: 'Unauthorized. Authentication required.',
      })
      for (const role of ['customer', 'editor', 'staff']) {
        const res = authorizeApiUser({ id: 'u1', role }, isUserAdmin)
        assert.equal(res.authorized, false, `${role} blocked on admin-only endpoint`)
        if (!res.authorized) assert.equal(res.status, 403)
      }
      assert.deepEqual(authorizeApiUser({ id: 'a1', role: 'admin' }, isUserAdmin), { authorized: true })

      const anonLeads = authorizeApiUser(null, isUserAdminOrEditor)
      assert.equal(anonLeads.authorized, false)
      if (!anonLeads.authorized) assert.equal(anonLeads.status, 401)

      const custLeads = authorizeApiUser({ id: 'c1', role: 'customer' }, isUserAdminOrEditor)
      assert.equal(custLeads.authorized, false)
      if (!custLeads.authorized) assert.equal(custLeads.status, 403)

      assert.deepEqual(authorizeApiUser({ id: 'e1', role: 'editor' }, isUserAdminOrEditor), { authorized: true })
      assert.deepEqual(authorizeApiUser({ id: 's1', role: 'staff' }, isUserAdminOrEditor), { authorized: true })
      assert.deepEqual(authorizeApiUser({ id: 'a1', role: 'admin' }, isUserAdminOrEditor), { authorized: true })
    })

    it('wires authorizeApiUser and explicit restore confirmation into all /api/admin/* routes', () => {
      const root = path.resolve(process.cwd(), 'src/app/api/admin')
      const exportSrc = readFileSync(path.join(root, 'backup/export/route.ts'), 'utf8')
      const restoreSrc = readFileSync(path.join(root, 'backup/restore/route.ts'), 'utf8')
      const leadsSrc = readFileSync(path.join(root, 'leads/export/route.ts'), 'utf8')

      assert.match(exportSrc, /authorizeApiUser\([^,]+,\s*isUserAdmin/)
      assert.match(restoreSrc, /authorizeApiUser\([^,]+,\s*isUserAdmin/)
      assert.match(restoreSrc, /CONFIRM_RESTORE/)
      assert.match(restoreSrc, /ENABLE_BACKUP_RESTORE/)
      assert.match(leadsSrc, /authorizeApiUser\([^,]+,\s*isUserAdminOrEditor/)
    })
  })

  describe('6. Reviews, KeywordLinks, GraphQL & Dead Query Checks', () => {
    it('Reviews public read returns approved-only filter, default status is pending, REST create is admin-only', () => {
      const readFn = Reviews.access?.read as any
      assert.deepEqual(readFn(anonReq), { status: { equals: 'approved' } })
      assert.deepEqual(readFn(customerAReq), { status: { equals: 'approved' } })
      assert.equal(readFn(editorReq), true)
      assert.equal(readFn(adminReq), true)

      assert.equal(Boolean((Reviews.access?.create as any)(customerAReq)), false)
      assert.equal(Boolean((Reviews.access?.create as any)(adminReq)), true)

      const statusField = Reviews.fields.find((f: any) => f.name === 'status') as any
      assert.equal(statusField?.defaultValue, 'pending')
    })

    it('KeywordLinks has explicit admin-only create/update/delete', () => {
      assert.equal(Boolean((KeywordLinks.access?.read as any)(anonReq)), true)
      for (const op of ['create', 'update', 'delete'] as const) {
        const fn = KeywordLinks.access?.[op] as any
        assert.equal(typeof fn, 'function', `KeywordLinks.access.${op} must exist`)
        assert.equal(Boolean(fn(anonReq)), false)
        assert.equal(Boolean(fn(customerAReq)), false)
        assert.equal(Boolean(fn(editorReq)), false)
        assert.equal(Boolean(fn(adminReq)), true)
      }
    })

    it('GraphQL and GraphQL Playground are disabled in production config and route handlers', () => {
      const payloadCfgSrc = readFileSync(path.resolve(process.cwd(), 'src/payload.config.ts'), 'utf8')
      const gqlRouteSrc = readFileSync(path.resolve(process.cwd(), 'src/app/(payload)/api/graphql/route.ts'), 'utf8')
      const playgroundSrc = readFileSync(
        path.resolve(process.cwd(), 'src/app/(payload)/api/graphql-playground/route.ts'),
        'utf8',
      )
      assert.match(payloadCfgSrc, /graphQL:\s*\{[\s\S]*disable:\s*true[\s\S]*disablePlaygroundInProduction:\s*true/)
      assert.match(gqlRouteSrc, /status:\s*404/)
      assert.match(playgroundSrc, /status:\s*404/)
    })

    it('dead slug: "home" query removed from queries.ts and llms.txt uses getPublicIndexableInventory() -> getStorefrontHomepage()', () => {
      const queriesSrc = readFileSync(path.resolve(process.cwd(), 'src/lib/cms/queries.ts'), 'utf8')
      const llmsSrc = readFileSync(path.resolve(process.cwd(), 'src/app/llms.txt/route.ts'), 'utf8')
      const publicIndexSrc = readFileSync(path.resolve(process.cwd(), 'src/lib/seo/public-index.ts'), 'utf8')
      assert.equal(queriesSrc.includes("slug: 'home'"), false)
      assert.equal(queriesSrc.includes('getHomePageData'), false)
      assert.match(llmsSrc, /getPublicIndexableInventory/)
      assert.match(publicIndexSrc, /getStorefrontHomepage/)
    })
  })
})
