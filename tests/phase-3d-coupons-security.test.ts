import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'

import { isAdmin, isAdminOrEditor } from '../src/access/cms'
import { Coupons } from '../src/collections/Coupons'
import { evaluateCouponValidation } from '../src/lib/coupons/evaluate-coupon'
import { POST as validateCouponPost } from '../src/app/(store)/api/coupons/validate/route'

const adminReq = { req: { user: { id: 'a1', role: 'admin', email: 'admin@lovixacosmetic.com' } } } as any
const staffReq = { req: { user: { id: 's1', role: 'staff', email: 'staff@lovixacosmetic.com' } } } as any
const editorReq = { req: { user: { id: 'e1', role: 'editor', email: 'editor@lovixacosmetic.com' } } } as any
const customerReq = { req: { user: { id: 'c1', role: 'customer', email: 'cust@example.com' } } } as any
const anonReq = { req: { user: null } } as any

function readWorkspaceFile(relPath: string): string {
  return readFileSync(path.resolve(process.cwd(), relPath), 'utf8')
}

describe('Phase 3D Coupons Access Control & Validation Security', () => {
  describe('1. Coupons Collection RBAC', () => {
    it('restricts Coupons read to admin/editor/staff and write operations to admin only', () => {
      assert.equal(Coupons.access?.read, isAdminOrEditor)
      assert.equal(Coupons.access?.create, isAdmin)
      assert.equal(Coupons.access?.update, isAdmin)
      assert.equal(Coupons.access?.delete, isAdmin)

      const readFn = Coupons.access?.read as (args: any) => boolean
      const createFn = Coupons.access?.create as (args: any) => boolean
      const updateFn = Coupons.access?.update as (args: any) => boolean
      const deleteFn = Coupons.access?.delete as (args: any) => boolean

      assert.equal(readFn(adminReq), true)
      assert.equal(readFn(editorReq), true)
      assert.equal(readFn(staffReq), true)
      assert.equal(readFn(customerReq), false)
      assert.equal(readFn(anonReq), false)

      for (const fn of [createFn, updateFn, deleteFn]) {
        assert.equal(fn(adminReq), true)
        assert.equal(fn(editorReq), false)
        assert.equal(fn(staffReq), false)
        assert.equal(fn(customerReq), false)
        assert.equal(fn(anonReq), false)
      }
    })
  })

  describe('2. Shared Coupon Validation & Checkout Consistency', () => {
    it('evaluates valid CMS coupons and whitelists only safe response fields', () => {
      const result = evaluateCouponValidation({
        couponDoc: {
          code: 'RITUAL25',
          discountType: 'percentage',
          discountValue: 25,
          minOrderAmount: 500,
          maxDiscountAmount: 400,
          usageLimit: 100,
          perUserLimit: 1,
          usedCount: 5,
          usedBy: [{ phone: '9876543210', email: 'other@example.com' }],
          isActive: true,
          expiresAt: new Date(Date.now() + 86400_000).toISOString(),
        },
        rawCode: '  ritual25 ',
        subtotal: 2000,
        phone: '9123456789',
        email: 'buyer@example.com',
      })

      assert.equal(result.ok, true)
      if (!result.ok) return
      assert.equal(result.data.discount, 400) // capped by maxDiscountAmount
      assert.equal(result.isFreeShipping, false)

      const returnedKeys = Object.keys(result.data).sort()
      assert.deepEqual(returnedKeys, [
        'code',
        'discount',
        'discountType',
        'discountValue',
        'maxDiscountAmount',
        'message',
        'minOrderAmount',
        'valid',
      ])
    })

    it('rejects expired, inactive, over-limit, and unknown codes without leaking other coupons', () => {
      const expired = evaluateCouponValidation({
        couponDoc: {
          code: 'OLD10',
          discountType: 'percentage',
          discountValue: 10,
          isActive: true,
          expiresAt: new Date(Date.now() - 10_000).toISOString(),
        },
        rawCode: 'OLD10',
        subtotal: 1000,
      })
      assert.equal(expired.ok, false)
      if (!expired.ok) {
        assert.equal(expired.status, 400)
        assert.match(expired.error, /expired/i)
      }

      const inactive = evaluateCouponValidation({
        couponDoc: {
          code: 'PAUSED10',
          discountType: 'fixed_amount',
          discountValue: 100,
          isActive: false,
        },
        rawCode: 'PAUSED10',
        subtotal: 1000,
      })
      assert.equal(inactive.ok, false)
      if (!inactive.ok) assert.equal(inactive.status, 400)

      const redeemedByUser = evaluateCouponValidation({
        couponDoc: {
          code: 'ONCE50',
          discountType: 'fixed_amount',
          discountValue: 50,
          perUserLimit: 1,
          usedBy: [{ phone: '+91 98765 43210', email: 'repeat@example.com' }],
          isActive: true,
        },
        rawCode: 'ONCE50',
        subtotal: 1000,
        phone: '9876543210',
      })
      assert.equal(redeemedByUser.ok, false)
      if (!redeemedByUser.ok) assert.equal(redeemedByUser.status, 400)

      const invalid = evaluateCouponValidation({
        couponDoc: null,
        rawCode: 'UNKNOWN_XYZ_999',
        subtotal: 1500,
      })
      assert.equal(invalid.ok, false)
      if (!invalid.ok) {
        assert.equal(invalid.status, 404)
        assert.equal(invalid.error, 'Invalid coupon code. Please check and try again.')
        assert.equal(invalid.error.includes('LOVIXA15'), false)
        assert.equal(invalid.error.includes('WELCOME10'), false)
      }
    })

    it('requires active CMS coupon docs and rejects unseeded fallback codes cleanly', () => {
      const noDoc15 = evaluateCouponValidation({
        couponDoc: null,
        rawCode: 'LOVIXA15',
        subtotal: 1000,
      })
      assert.equal(noDoc15.ok, false)
      if (!noDoc15.ok) assert.equal(noDoc15.status, 404)

      const okCms15 = evaluateCouponValidation({
        couponDoc: {
          code: 'LOVIXA15',
          discountType: 'percentage',
          discountValue: 15,
          maxDiscountAmount: 300,
          isActive: true,
        },
        rawCode: 'LOVIXA15',
        subtotal: 1000,
      })
      assert.equal(okCms15.ok, true)
      if (okCms15.ok) assert.equal(okCms15.data.discount, 150)

      const lowCms20 = evaluateCouponValidation({
        couponDoc: {
          code: 'LOVIXA20',
          discountType: 'percentage',
          discountValue: 20,
          minOrderAmount: 1499,
          maxDiscountAmount: 500,
          isActive: true,
        },
        rawCode: 'LOVIXA20',
        subtotal: 500,
      })
      assert.equal(lowCms20.ok, false)
      if (!lowCms20.ok) assert.equal(lowCms20.status, 400)
    })

    it('wires validate and checkout routes with overrideAccess: true and shared evaluation', () => {
      const validateSrc = readWorkspaceFile('src/app/(store)/api/coupons/validate/route.ts')
      const checkoutSrc = readWorkspaceFile('src/app/(store)/api/checkout/route.ts')

      assert.equal(validateSrc.includes('overrideAccess: true'), true)
      assert.equal(validateSrc.includes('evaluateCouponValidation'), true)
      assert.equal(validateSrc.includes('checkRateLimit'), true)

      assert.equal(checkoutSrc.includes('overrideAccess: true'), true)
      assert.equal(checkoutSrc.includes('evaluateCouponValidation'), true)
    })
  })

  describe('3. Validate Endpoint Input & Rate-Limit Protection', () => {
    it('rejects empty/oversized coupon codes and enforces 429 rate limiting per IP', async () => {
      const testIp = '198.51.100.77'

      const missingRes = await validateCouponPost(
        new Request('http://localhost/api/coupons/validate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-forwarded-for': testIp },
          body: JSON.stringify({ code: '   ', subtotal: 500 }),
        }),
      )
      assert.equal(missingRes.status, 400)

      // Exhaust remaining 19 allowed calls within the 20/min window
      for (let i = 0; i < 19; i++) {
        const res = await validateCouponPost(
          new Request('http://localhost/api/coupons/validate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-forwarded-for': testIp },
            body: JSON.stringify({ code: 'X'.repeat(80), subtotal: 500 }),
          }),
        )
        assert.equal(res.status, 400)
      }

      // 21st request must be rate-limited
      const limitedRes = await validateCouponPost(
        new Request('http://localhost/api/coupons/validate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-forwarded-for': testIp },
          body: JSON.stringify({ code: 'LOVIXA15', subtotal: 500 }),
        }),
      )
      assert.equal(limitedRes.status, 429)
    })
  })
})
