import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@/payload.config'
import crypto from 'crypto'
import { checkRateLimit, getClientIp } from '@/lib/rateLimit'
import {
  MAX_OTP_ATTEMPTS,
  encodeOtpToken,
  encodeResetToken,
  hashOtpSecret,
  parseOtpToken,
  safeHashEqual,
} from '@/lib/auth/otp'

export async function POST(req: NextRequest) {
  try {
    const clientIp = getClientIp(req)
    if (!checkRateLimit(`forgot_verify_ip_${clientIp}`, { limit: 10, windowMs: 15 * 60 * 1000 })) {
      return NextResponse.json(
        { error: 'Too many verification attempts. Please try again later.' },
        { status: 429 },
      )
    }

    const body = await req.json().catch(() => ({}))
    const { email, otp } = body

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Email is required.' }, { status: 400 })
    }

    if (!otp || typeof otp !== 'string' || !/^\d{6}$/.test(otp.trim())) {
      return NextResponse.json(
        { error: 'Please enter the complete 6-digit verification code.' },
        { status: 400 },
      )
    }

    const normalizedEmail = email.toLowerCase().trim()
    const cleanOtp = otp.trim()
    const payload = await getPayload({ config: configPromise })

    const users = await payload.find({
      collection: 'users',
      where: { email: { equals: normalizedEmail } },
      limit: 1,
      showHiddenFields: true,
      overrideAccess: true,
    })

    if (!users.docs || users.docs.length === 0) {
      return NextResponse.json(
        { error: 'Invalid or expired verification code.' },
        { status: 400 },
      )
    }

    const targetUser = users.docs[0] as any
    const parsed = parseOtpToken(targetUser.resetPasswordToken)

    if (!parsed) {
      return NextResponse.json(
        { error: 'Invalid or expired verification code.' },
        { status: 400 },
      )
    }

    if (parsed.attempts >= MAX_OTP_ATTEMPTS) {
      await payload.update({
        collection: 'users',
        id: targetUser.id,
        data: { resetPasswordToken: null, resetPasswordExpiration: null },
        overrideAccess: true,
      })
      return NextResponse.json(
        { error: 'Too many failed verification attempts. Please request a new code.' },
        { status: 429 },
      )
    }

    const expiration = targetUser.resetPasswordExpiration
    if (!expiration || new Date(expiration).getTime() < Date.now()) {
      return NextResponse.json(
        { error: 'This verification code has expired. Please click "Resend code" to get a new one.' },
        { status: 400 },
      )
    }

    const candidateHash = hashOtpSecret(cleanOtp)
    if (!safeHashEqual(candidateHash, parsed.hash)) {
      const nextAttempts = parsed.attempts + 1
      await payload.update({
        collection: 'users',
        id: targetUser.id,
        data:
          nextAttempts >= MAX_OTP_ATTEMPTS
            ? { resetPasswordToken: null, resetPasswordExpiration: null }
            : {
                // Keep existing hash while bumping attempt count
                resetPasswordToken: `otphash:${parsed.hash}:${nextAttempts}`,
              },
        overrideAccess: true,
      })
      return NextResponse.json(
        { error: 'Invalid or expired verification code.' },
        { status: 400 },
      )
    }

    const resetToken = crypto.randomBytes(32).toString('hex')
    const tokenExpiration = new Date(Date.now() + 15 * 60 * 1000).toISOString()

    // Store hashed reset token at rest; return raw one-time token to client
    await payload.update({
      collection: 'users',
      id: targetUser.id,
      data: {
        resetPasswordToken: encodeResetToken(resetToken),
        resetPasswordExpiration: tokenExpiration,
      },
      overrideAccess: true,
    })

    return NextResponse.json({
      success: true,
      message: 'Code verified successfully! You can now set your new password.',
      resetToken,
    })
  } catch (err: any) {
    console.error('[Verify OTP Error]', err)
    return NextResponse.json(
      { error: 'Verification failed. Please try again.' },
      { status: 500 },
    )
  }
}
