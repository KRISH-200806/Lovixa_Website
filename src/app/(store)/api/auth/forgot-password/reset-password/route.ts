import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@/payload.config'
import { cookies } from 'next/headers'
import { checkRateLimit, getClientIp } from '@/lib/rateLimit'
import { hashOtpSecret, parseResetTokenHash, safeHashEqual } from '@/lib/auth/otp'

export async function POST(req: NextRequest) {
  try {
    const clientIp = getClientIp(req)
    if (!checkRateLimit(`forgot_reset_ip_${clientIp}`, { limit: 10, windowMs: 15 * 60 * 1000 })) {
      return NextResponse.json(
        { error: 'Too many password reset attempts. Please try again later.' },
        { status: 429 },
      )
    }

    const body = await req.json().catch(() => ({}))
    const { email, resetToken, newPassword } = body

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Email is required.' }, { status: 400 })
    }

    if (!resetToken || typeof resetToken !== 'string') {
      return NextResponse.json(
        { error: 'Session expired or invalid reset token. Please verify OTP again.' },
        { status: 400 },
      )
    }

    if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long.' },
        { status: 400 },
      )
    }

    const normalizedEmail = email.toLowerCase().trim()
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
        { error: 'Invalid or expired reset session. Please request a new OTP.' },
        { status: 400 },
      )
    }

    const targetUser = users.docs[0] as any
    const storedHash = parseResetTokenHash(targetUser.resetPasswordToken)
    const candidateHash = hashOtpSecret(resetToken.trim())

    if (!storedHash || !safeHashEqual(candidateHash, storedHash)) {
      return NextResponse.json(
        { error: 'Invalid or expired reset session. Please request a new OTP.' },
        { status: 400 },
      )
    }

    const expiration = targetUser.resetPasswordExpiration
    if (!expiration || new Date(expiration).getTime() < Date.now()) {
      return NextResponse.json(
        { error: 'Your reset session has expired. Please request a new OTP.' },
        { status: 400 },
      )
    }

    await payload.update({
      collection: 'users',
      id: targetUser.id,
      data: {
        password: newPassword,
        resetPasswordToken: null,
        resetPasswordExpiration: null,
      },
      overrideAccess: true,
    })

    let token: string | undefined = undefined
    try {
      const loginResult = await payload.login({
        collection: 'users',
        data: {
          email: normalizedEmail,
          password: newPassword,
        },
      })

      if (loginResult && loginResult.token) {
        token = loginResult.token
        const cookieStore = await cookies()
        cookieStore.set('payload-token', loginResult.token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          path: '/',
          sameSite: 'lax',
          maxAge: 60 * 60 * 24 * 7,
        })
      }
    } catch (loginErr) {
      console.warn('[Reset Password] Auto-login notice:', loginErr)
    }

    return NextResponse.json({
      success: true,
      message: 'Your password has been updated successfully.',
      token,
      user: {
        id: targetUser.id,
        email: targetUser.email,
        name: targetUser.name,
        role: targetUser.role,
      },
    })
  } catch (err: any) {
    console.error('[Reset Password Error]', err)
    return NextResponse.json(
      { error: 'Failed to update password. Please try again.' },
      { status: 500 },
    )
  }
}
