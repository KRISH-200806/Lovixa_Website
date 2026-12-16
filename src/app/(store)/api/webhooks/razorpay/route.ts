import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { getPayload } from 'payload'
import configPromise from '@/payload.config'
import { decrementItemsStock } from '@/lib/inventory/inventory'

function constantTimeHexEqual(expected: string, actual: string): boolean {
  const a = Buffer.from(expected, 'utf8')
  const b = Buffer.from(actual, 'utf8')
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

export async function POST(req: Request) {
  try {
    const rawBody = await req.text()
    const signature = req.headers.get('x-razorpay-signature')
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET

    if (!webhookSecret || !signature) {
      return NextResponse.json(
        { error: 'Razorpay webhook configuration or signature missing' },
        { status: 400 },
      )
    }

    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex')

    if (!constantTimeHexEqual(expectedSignature, signature)) {
      console.error('⚠️ Razorpay webhook signature verification failed')
      return NextResponse.json({ error: 'Signature verification failed' }, { status: 400 })
    }

    const event = JSON.parse(rawBody)
    const eventId = req.headers.get('x-razorpay-event-id') || event?.payload?.payment?.entity?.id || ''
    const payload = await getPayload({ config: configPromise })

    switch (event.event) {
      case 'order.paid':
      case 'payment.captured': {
        const paymentEntity = event.payload?.payment?.entity
        if (!paymentEntity) break
        const receipt =
          paymentEntity.notes?.receipt ||
          paymentEntity.notes?.orderNumber ||
          paymentEntity.description

        if (receipt) {
          const orders = await payload.find({
            collection: 'orders',
            where: { orderNumber: { equals: receipt } },
            limit: 1,
            overrideAccess: true,
          })

          if (orders.docs.length > 0) {
            const existingOrder = orders.docs[0] as any
            const existingNotes = typeof existingOrder.adminNotes === 'string' ? existingOrder.adminNotes : ''
            const alreadyHandled =
              existingOrder.paymentStatus === 'paid' ||
              (paymentEntity.id && existingOrder.paymentIntentId === paymentEntity.id) ||
              (eventId && existingNotes.includes(`[rzp-evt:${eventId}]`))

            if (alreadyHandled) {
              return NextResponse.json({ received: true, deduplicated: true })
            }

            await payload.update({
              collection: 'orders',
              id: existingOrder.id,
              overrideAccess: true,
              data: {
                paymentStatus: 'paid',
                orderStatus: 'confirmed',
                paymentIntentId: paymentEntity.id,
                ...(eventId
                  ? { adminNotes: `${existingNotes}\n[rzp-evt:${eventId}]`.trim() }
                  : {}),
              },
            })

            if (Array.isArray(existingOrder.items) && existingOrder.items.length > 0) {
              await decrementItemsStock(payload, existingOrder.items)
            }

            if (existingOrder.couponCode) {
              try {
                const coupons = await payload.find({
                  collection: 'coupons',
                  where: { code: { equals: String(existingOrder.couponCode).toUpperCase() } },
                  limit: 1,
                  overrideAccess: true,
                })
                if (coupons.docs.length > 0) {
                  const couponDoc = coupons.docs[0] as any
                  const alreadyLogged = (couponDoc.usedBy || []).some(
                    (entry: any) => entry.orderNumber === existingOrder.orderNumber,
                  )
                  if (!alreadyLogged) {
                    await payload.update({
                      collection: 'coupons',
                      id: couponDoc.id,
                      overrideAccess: true,
                      data: {
                        usedCount: (couponDoc.usedCount || 0) + 1,
                        usedBy: [
                          ...(couponDoc.usedBy || []),
                          {
                            phone: existingOrder.customerPhone,
                            email: existingOrder.customerEmail,
                            orderNumber: existingOrder.orderNumber,
                            usedAt: new Date().toISOString(),
                          },
                        ],
                      },
                    })
                  }
                }
              } catch (couponErr) {
                console.warn('Coupon counter increment notice:', couponErr)
              }
            }
          }
        }
        break
      }
      case 'payment.failed': {
        const paymentEntity = event.payload?.payment?.entity
        const receipt = paymentEntity?.notes?.receipt || paymentEntity?.notes?.orderNumber
        if (receipt) {
          const orders = await payload.find({
            collection: 'orders',
            where: { orderNumber: { equals: receipt } },
            limit: 1,
            overrideAccess: true,
          })
          if (orders.docs.length > 0) {
            const existingOrder = orders.docs[0] as any
            if (existingOrder.paymentStatus !== 'paid') {
              await payload.update({
                collection: 'orders',
                id: existingOrder.id,
                overrideAccess: true,
                data: { paymentStatus: 'failed' },
              })
            }
          }
        }
        break
      }
    }

    return NextResponse.json({ received: true })
  } catch (error: any) {
    console.error('Razorpay webhook processing error:', error)
    return NextResponse.json(
      { error: 'Internal webhook error' },
      { status: 500 },
    )
  }
}
