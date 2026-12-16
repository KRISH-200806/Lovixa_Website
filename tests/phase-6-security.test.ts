import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

import { requireSeoReportStaff } from '../src/lib/seo-report/auth'
import {
  issueSignedGuestToken,
  safeTokenCompare,
  verifySignedGuestToken,
} from '../src/lib/checkout/guest-token'
import {
  MAX_OTP_ATTEMPTS,
  encodeOtpToken,
  encodeResetToken,
  generateNumericOtp,
  hashOtpSecret,
  parseOtpToken,
  parseResetTokenHash,
  safeHashEqual,
} from '../src/lib/auth/otp'
import { verifyRazorpaySignature } from '../src/lib/payments/razorpay'
import { Media } from '../src/collections/Media'
import { validateEnv } from '../src/lib/env'

const ROOT = process.cwd()
function readRel(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8')
}

describe('Phase 6 Commit 1: Security Hardening Verification', () => {
  it('1. /api/seo-reports/* staff guard returns 401 when anon and 403 for customers, 200 pass for staff/editor/admin', async () => {
    const mockPayload = (user: any) =>
      ({
        auth: async () => ({ user }),
      }) as any

    const anon = await requireSeoReportStaff(mockPayload(null), new Headers())
    assert.equal(anon.errorResponse?.status, 401)

    const customer = await requireSeoReportStaff(
      mockPayload({ id: 'u1', role: 'customer' }),
      new Headers(),
    )
    assert.equal(customer.errorResponse?.status, 403)

    for (const role of ['admin', 'editor', 'staff']) {
      const ok = await requireSeoReportStaff(mockPayload({ id: 's1', role }), new Headers())
      assert.equal(ok.errorResponse, undefined)
      assert.equal(ok.user.role, role)
    }

    const seoRoutes = [
      'src/app/api/seo-reports/generate/route.ts',
      'src/app/api/seo-reports/sync-rules/route.ts',
      'src/app/api/seo-reports/targets/route.ts',
      'src/app/api/seo-reports/[id]/export/route.ts',
      'src/app/api/seo-reports/[id]/manual-check/route.ts',
    ]
    for (const routeFile of seoRoutes) {
      assert.match(readRel(routeFile), /requireSeoReportStaff/)
    }
  })

  it('2. Checkout signed guestAccessToken binds to orderNumber and rejects tampered tokens', () => {
    const token = issueSignedGuestToken('LVX-2026-1234')
    assert.ok(token.includes('.'))
    assert.equal(verifySignedGuestToken('LVX-2026-1234', token), true)
    assert.equal(verifySignedGuestToken('LVX-2026-9999', token), false)
    assert.equal(verifySignedGuestToken('LVX-2026-1234', `${token}tamper`), false)
    assert.equal(safeTokenCompare('abc', 'abc'), true)
    assert.equal(safeTokenCompare('abc', 'abd'), false)

    const checkoutSrc = readRel('src/app/(store)/api/checkout/route.ts')
    assert.match(checkoutSrc, /customerId cannot be specified without authentication/)
    assert.match(checkoutSrc, /valid guestAccessToken required/)
    assert.equal(checkoutSrc.includes('let customerUserId = authUser?.id || body.customerId'), false)
  })

  it('3. Forgot-password OTP uses crypto.randomInt, hashed storage, max attempts, timingSafeEqual & no enumeration', () => {
    const otp = generateNumericOtp()
    assert.match(otp, /^\d{6}$/)
    const encoded = encodeOtpToken(otp, 0)
    assert.equal(encoded.includes(otp), false, 'Plain OTP must not appear in stored token')

    const parsed = parseOtpToken(encoded)
    assert.ok(parsed)
    assert.equal(parsed.attempts, 0)
    assert.equal(safeHashEqual(hashOtpSecret(otp), parsed.hash), true)
    assert.equal(safeHashEqual(hashOtpSecret('000000'), parsed.hash), false)
    assert.equal(MAX_OTP_ATTEMPTS, 5)

    const resetTok = crypto.randomBytes(32).toString('hex')
    const encodedReset = encodeResetToken(resetTok)
    assert.equal(encodedReset.includes(resetTok), false)
    const parsedResetHash = parseResetTokenHash(encodedReset)
    assert.ok(parsedResetHash)
    assert.equal(safeHashEqual(hashOtpSecret(resetTok), parsedResetHash), true)

    const sendSrc = readRel('src/app/(store)/api/auth/forgot-password/send-otp/route.ts')
    assert.equal(sendSrc.includes('Math.random'), false)
    assert.equal(sendSrc.includes('{ status: 404 }'), false)
    assert.match(sendSrc, /checkRateLimit/)
  })

  it('4. Rate limiting enabled on register, newsletter, and forgot-password endpoints', () => {
    assert.match(readRel('src/app/(store)/api/auth/register/route.ts'), /checkRateLimit/)
    assert.match(readRel('src/app/(store)/api/newsletter/route.ts'), /checkRateLimit/)
    assert.match(
      readRel('src/app/(store)/api/auth/forgot-password/verify-otp/route.ts'),
      /checkRateLimit/,
    )
    assert.match(
      readRel('src/app/(store)/api/auth/forgot-password/reset-password/route.ts'),
      /checkRateLimit/,
    )
  })

  it('5. Razorpay uses timingSafeEqual + atomic idempotent dedupe; Stripe webhook disabled cleanly (410)', () => {
    const prevSecret = process.env.RAZORPAY_KEY_SECRET
    process.env.RAZORPAY_KEY_SECRET = 'test_rzp_secret_123'
    try {
      const sig = crypto
        .createHmac('sha256', 'test_rzp_secret_123')
        .update('order_1|pay_1')
        .digest('hex')
      assert.equal(
        verifyRazorpaySignature({ orderId: 'order_1', paymentId: 'pay_1', signature: sig }),
        true,
      )
      assert.equal(
        verifyRazorpaySignature({ orderId: 'order_1', paymentId: 'pay_1', signature: 'bad' }),
        false,
      )
    } finally {
      if (prevSecret === undefined) delete process.env.RAZORPAY_KEY_SECRET
      else process.env.RAZORPAY_KEY_SECRET = prevSecret
    }

    const rzpWebhook = readRel('src/app/(store)/api/webhooks/razorpay/route.ts')
    assert.match(rzpWebhook, /timingSafeEqual/)
    assert.match(rzpWebhook, /deduplicated/)
    assert.match(rzpWebhook, /decrementItemsStock/)

    const stripeWebhook = readRel('src/app/(store)/api/webhooks/stripe/route.ts')
    assert.match(stripeWebhook, /status:\s*410/)
  })

  it('6. Health endpoint restricts detailed telemetry, env validation fails fast, and Media blocks SVG/oversized uploads', async () => {
    const healthSrc = readRel('src/app/api/health/route.ts')
    assert.match(healthSrc, /isDetailedHealthAuthorized/)

    const doctorSrc = readRel('scripts/doctor.ts')
    assert.match(doctorSrc, /checkEnv\('MONGODB_URI',\s*true\)/)

    const syncAdminSrc = readRel('scripts/sync-admin.ts')
    assert.equal(syncAdminSrc.includes('LovixaCosmetic@2026!'), false)

    const payloadCfg = readRel('src/payload.config.ts')
    assert.equal(payloadCfg.includes('fallback-secret-for-development-only-replace-in-prod'), false)
    assert.match(payloadCfg, /validateEnv/)

    const prevPayloadSecret = process.env.PAYLOAD_SECRET
    delete process.env.PAYLOAD_SECRET
    try {
      assert.throws(() => validateEnv('mongodb'), /Environment validation failed/)
    } finally {
      if (prevPayloadSecret !== undefined) process.env.PAYLOAD_SECRET = prevPayloadSecret
    }

    // Media upload hardening checks
    const allowedMimes = (Media.upload as any)?.mimeTypes as string[]
    assert.equal(allowedMimes.includes('image/svg+xml'), false)
    assert.equal(allowedMimes.includes('image/webp'), true)

    const beforeValidate = Media.hooks?.beforeValidate?.[0]
    assert.ok(beforeValidate)
    assert.throws(
      () =>
        beforeValidate({
          data: { filesize: 12 * 1024 * 1024, mimeType: 'image/png' },
          req: {} as any,
          operation: 'create',
        } as any),
      /maximum allowed size/i,
    )
    assert.throws(
      () =>
        beforeValidate({
          data: { filesize: 1024, mimeType: 'image/svg+xml' },
          req: {} as any,
          operation: 'create',
        } as any),
      /Unsupported file type/i,
    )

    assert.match(readRel('src/app/global-error.tsx'), /captureException/)
    assert.match(readRel('src/app/(store)/error.tsx'), /captureException/)
  })
})
