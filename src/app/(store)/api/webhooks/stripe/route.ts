import { NextResponse } from 'next/server'

/**
 * Stripe webhook is disabled because checkout uses direct WhatsApp confirmation
 * without online card payment processing.
 */
export async function POST() {
  return NextResponse.json(
    {
      error: 'Online Stripe payments are disabled on this storefront.',
      code: 'PAYMENT_GATEWAY_DISABLED',
    },
    { status: 410 },
  )
}
