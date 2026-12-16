export interface CouponUsageEntry {
  phone?: string | null
  email?: string | null
}

export interface CouponDocLike {
  code?: string | null
  discountType?: 'percentage' | 'fixed_amount' | 'free_shipping' | string | null
  discountValue?: number | null
  minOrderAmount?: number | null
  maxDiscountAmount?: number | null
  usageLimit?: number | null
  perUserLimit?: number | null
  usedCount?: number | null
  usedBy?: CouponUsageEntry[] | null
  isActive?: boolean | null
  expiresAt?: string | Date | null
}

export interface SafeValidatedCoupon {
  valid: true
  code: string
  discountType: 'percentage' | 'fixed_amount' | 'free_shipping'
  discountValue: number
  discount: number
  minOrderAmount: number
  maxDiscountAmount: number | null
  message: string
}

export type CouponEvaluationResult =
  | {
      ok: true
      couponDoc?: CouponDocLike | null
      isFreeShipping: boolean
      data: SafeValidatedCoupon
    }
  | {
      ok: false
      status: 400 | 404
      error: string
    }

/**
 * Shared authoritative coupon validation used by `/api/coupons/validate` and `/api/checkout`.
 * Evaluates CMS `Coupons` docs only (no hardcoded fallback codes) and returns safe summary fields
 * without leaking redemption history (`usedBy`), counters, internal IDs, or unrelated coupons.
 */
export function evaluateCouponValidation(params: {
  couponDoc?: CouponDocLike | null
  rawCode: string
  subtotal: number
  phone?: string
  email?: string
  nowMs?: number
}): CouponEvaluationResult {
  const cleanCode = params.rawCode.trim().toUpperCase()
  const numericSubtotal = Math.max(0, Number(params.subtotal) || 0)
  const cleanPhone = params.phone ? String(params.phone).replace(/[^0-9]/g, '').slice(-10) : ''
  const cleanEmail = params.email ? String(params.email).trim().toLowerCase() : ''
  const nowMs = params.nowMs ?? Date.now()

  const doc = params.couponDoc
  if (doc) {
    if (doc.isActive === false) {
      return { ok: false, status: 400, error: 'This coupon is no longer active.' }
    }

    if (doc.expiresAt && new Date(doc.expiresAt).getTime() < nowMs) {
      return { ok: false, status: 400, error: 'This coupon has expired.' }
    }

    if (doc.usageLimit && (doc.usedCount || 0) >= doc.usageLimit) {
      return {
        ok: false,
        status: 400,
        error: 'This coupon has already been redeemed and has reached its usage limit.',
      }
    }

    const perUserLimit = doc.perUserLimit || 1
    const usedByList = Array.isArray(doc.usedBy) ? doc.usedBy : []
    if (cleanPhone || cleanEmail) {
      const userRedemptions = usedByList.filter((entry) => {
        const entryPhone = entry.phone ? String(entry.phone).replace(/[^0-9]/g, '').slice(-10) : ''
        const entryEmail = entry.email ? String(entry.email).trim().toLowerCase() : ''
        return (
          Boolean(cleanPhone && entryPhone && entryPhone === cleanPhone) ||
          Boolean(cleanEmail && entryEmail && entryEmail === cleanEmail)
        )
      }).length

      if (userRedemptions >= perUserLimit) {
        return {
          ok: false,
          status: 400,
          error: 'You have already redeemed this coupon code on a previous order.',
        }
      }
    }

    const minOrder = Number(doc.minOrderAmount) || 0
    if (minOrder > 0 && numericSubtotal < minOrder) {
      return {
        ok: false,
        status: 400,
        error: `Minimum order amount of ₹${minOrder} is required for coupon ${cleanCode}.`,
      }
    }

    const discountType =
      doc.discountType === 'fixed_amount' || doc.discountType === 'free_shipping'
        ? doc.discountType
        : 'percentage'
    const discountValue = Number(doc.discountValue) || 0
    const maxCap = typeof doc.maxDiscountAmount === 'number' && doc.maxDiscountAmount > 0
      ? doc.maxDiscountAmount
      : null

    let discount = 0
    if (discountType === 'percentage') {
      discount = (numericSubtotal * discountValue) / 100
      if (maxCap && discount > maxCap) discount = maxCap
    } else if (discountType === 'fixed_amount') {
      discount = Math.min(discountValue, numericSubtotal)
    }
    discount = Math.round(discount * 100) / 100

    const message =
      discountType === 'fixed_amount'
        ? `₹${discountValue} flat discount applied successfully!`
        : discountType === 'free_shipping'
          ? 'Free Express Shipping voucher applied!'
          : `${discountValue}% discount applied successfully!`

    return {
      ok: true,
      couponDoc: doc,
      isFreeShipping: discountType === 'free_shipping',
      data: {
        valid: true,
        code: String(doc.code || cleanCode),
        discountType,
        discountValue,
        discount,
        minOrderAmount: minOrder,
        maxDiscountAmount: maxCap,
        message,
      },
    }
  }

  return {
    ok: false,
    status: 404,
    error: 'Invalid coupon code. Please check and try again.',
  }
}
