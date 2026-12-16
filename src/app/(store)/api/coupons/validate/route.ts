import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@/payload.config'
import { checkRateLimit, getClientIp } from '@/lib/rateLimit'
import { evaluateCouponValidation } from '@/lib/coupons/evaluate-coupon'

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req)
    if (!checkRateLimit(`coupon_${clientIp}`, { limit: 20, windowMs: 60 * 1000 })) {
      return NextResponse.json(
        { error: 'Too many coupon attempts. Please try again shortly.' },
        { status: 429 },
      )
    }

    let body: any
    try {
      body = await req.json()
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
    }

    const { code, subtotal = 0, phone = '', email = '' } = body || {}

    if (!code || typeof code !== 'string' || !code.trim() || code.trim().length > 64) {
      return NextResponse.json({ error: 'Coupon code is required' }, { status: 400 })
    }

    const cleanCode = code.trim().toUpperCase()
    const numericSubtotal = Number(subtotal) || 0

    let couponDoc: any = null
    try {
      const payload = await getPayload({ config: configPromise })
      const result = await payload.find({
        collection: 'coupons',
        where: { code: { equals: cleanCode } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
      couponDoc = result.docs?.[0] || null
    } catch (cmsErr) {
      console.warn('Coupon CMS query notice:', cmsErr)
    }

    const evaluation = evaluateCouponValidation({
      couponDoc,
      rawCode: cleanCode,
      subtotal: numericSubtotal,
      phone: typeof phone === 'string' ? phone : '',
      email: typeof email === 'string' ? email : '',
    })

    if (!evaluation.ok) {
      return NextResponse.json({ error: evaluation.error }, { status: evaluation.status })
    }

    // Explicitly whitelist returned keys so no internal coupon fields ever leak
    const {
      valid,
      code: validatedCode,
      discountType,
      discountValue,
      discount,
      minOrderAmount,
      maxDiscountAmount,
      message,
    } = evaluation.data

    return NextResponse.json({
      valid,
      code: validatedCode,
      discountType,
      discountValue,
      discount,
      minOrderAmount,
      maxDiscountAmount,
      message,
    })
  } catch (error: any) {
    console.error('Coupon validation error:', error)
    return NextResponse.json({ error: 'Unable to validate coupon code at this time.' }, { status: 500 })
  }
}
