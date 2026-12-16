import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@/payload.config'
import { sendPasswordResetOtpEmail } from '@/lib/email/otp-mailer'
import { checkRateLimit, getClientIp } from '@/lib/rateLimit'
import { encodeOtpToken, generateNumericOtp } from '@/lib/auth/otp'

const GENERIC_SENT_MESSAGE =
  'If an account exists for that email address, a 6-digit verification code has been sent.'

export async function POST(req: NextRequest) {
  try {
    const clientIp = getClientIp(req)
    if (!checkRateLimit(`forgot_send_ip_${clientIp}`, { limit: 8, windowMs: 15 * 60 * 1000 })) {
      return NextResponse.json(
        { error: 'Too many verification code requests. Please try again in a few minutes.' },
        { status: 429 },
      )
    }

    const body = await req.json().catch(() => ({}))
    const { email } = body

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 },
      )
    }

    const normalizedEmail = email.toLowerCase().trim()
    if (!checkRateLimit(`forgot_send_email_${normalizedEmail}`, { limit: 5, windowMs: 15 * 60 * 1000 })) {
      return NextResponse.json(
        { error: 'Too many verification code requests for this email. Please wait before trying again.' },
        { status: 429 },
      )
    }

    const payload = await getPayload({ config: configPromise })

    const users = await payload.find({
      collection: 'users',
      where: { email: { equals: normalizedEmail } },
      limit: 1,
      overrideAccess: true,
    })

    // Prevent email enumeration: return identical 200 response whether account exists or not
    if (!users.docs || users.docs.length === 0) {
      return NextResponse.json({
        success: true,
        message: GENERIC_SENT_MESSAGE,
      })
    }

    const targetUser = users.docs[0] as any
    const otp = generateNumericOtp()
    const expiration = new Date(Date.now() + 10 * 60 * 1000).toISOString()

    // Store HMAC-hashed OTP + initial attempt counter (0) at rest
    await payload.update({
      collection: 'users',
      id: targetUser.id,
      data: {
        resetPasswordToken: encodeOtpToken(otp, 0),
        resetPasswordExpiration: expiration,
      },
      overrideAccess: true,
    })

    await sendPasswordResetOtpEmail({
      to: normalizedEmail,
      otp,
      customerName: targetUser.name || '',
    })

    return NextResponse.json({
      success: true,
      message: GENERIC_SENT_MESSAGE,
    })
  } catch (err: any) {
    console.error('[Forgot Password Error]', err)
    return NextResponse.json(
      { error: 'Failed to process verification request. Please try again later.' },
      { status: 500 },
    )
  }
}
