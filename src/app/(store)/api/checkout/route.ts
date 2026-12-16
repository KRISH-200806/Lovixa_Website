import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import configPromise from '@/payload.config'
import { sendOrderConfirmationEmail } from '@/lib/email/send-email'
import { validateItemsStock, decrementItemsStock } from '@/lib/inventory/inventory'
import { randomInt } from 'crypto'
import {
  issueSignedGuestToken,
  safeTokenCompare,
  verifySignedGuestToken,
} from '@/lib/checkout/guest-token'
import {
  generateWhatsAppOrderMessage,
  buildWhatsAppClickToChatUrl,
  validateIndianMobile,
  validateIndianPincode,
} from '@/lib/whatsapp/order'
import { checkRateLimit, getClientIp } from '@/lib/rateLimit'
import { COSMETIC_PRODUCTS } from '@/lib/constants/cosmetics-catalog'
import { evaluateCouponValidation } from '@/lib/coupons/evaluate-coupon'

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req)
    if (!checkRateLimit(`checkout_${clientIp}`, { limit: 15, windowMs: 10 * 60 * 1000 })) {
      return NextResponse.json(
        { error: 'Too many order requests in a short period. Please try again in a few minutes.' },
        { status: 429 }
      )
    }

    const body = await req.json()
    const {
      existingOrderId,
      customerEmail,
      customerName = 'Valued Customer',
      customerPhone,
      shippingAddress,
      currency = 'INR',
      currencySymbol = '₹',
      items,
      subtotal,
      discountTotal = 0,
      couponCode,
      shippingTotal = 0,
      taxTotal = 0,
      grandTotal,
      paymentProvider = 'whatsapp_manual',
    } = body

    // 1. Mandatory customer validation (Name, Phone, Items)
    const phone = (customerPhone || shippingAddress?.phone || '').trim()
    const name = (customerName || '').trim()

    if (!name || !phone || !items || items.length === 0) {
      return NextResponse.json(
        { error: 'Missing required order fields. Customer name, mobile number, and at least one item are required.' },
        { status: 400 }
      )
    }

    // Validate Indian Mobile Number
    const phoneCheck = validateIndianMobile(phone)
    if (!phoneCheck.valid) {
      return NextResponse.json({ error: phoneCheck.error || 'Invalid mobile number' }, { status: 400 })
    }
    const cleanPhone = phoneCheck.normalized

    const payload = await getPayload({ config: configPromise })

    // Determine effective currency & store settings
    let baseCurrencyCode = 'INR'
    let storeSettings: any = null
    try {
      storeSettings = await payload.findGlobal({ slug: 'store-settings' })
      baseCurrencyCode = storeSettings?.currency?.code || 'INR'
    } catch (settingsErr) {
      console.warn('Notice: Could not load store-settings global:', settingsErr)
    }

    // Validate Pincode if provided in shipping address
    const rawPincode = shippingAddress?.postalCode || shippingAddress?.pincode || ''
    if (rawPincode) {
      const serviceable = storeSettings?.shipping?.serviceablePincodes
      const pinCheck = validateIndianPincode(rawPincode, serviceable)
      if (!pinCheck.valid) {
        return NextResponse.json({ error: pinCheck.error }, { status: 400 })
      }
    }

    // Authoritative Item Pricing from DB / Catalog (defense against PROD-015, SEC-003)
    const verifiedItems: any[] = []
    for (const item of (items || [])) {
      const prodId = String(item.productId || item.product || item.id || '')
      const variantId = item.variantId ? String(item.variantId) : undefined
      const quantity = Math.max(1, Math.floor(Number(item.quantity) || 1))

      let authoritativePrice: number | null = null
      let resolvedBaseTitle = ''
      let variantTitle = item.variantTitle || item.optionsSummary || ''

      // 1. Check Base Product in DB first
      if (prodId) {
        try {
          const productDoc: any = await payload.findByID({
            collection: 'products',
            id: prodId,
          })
          if (productDoc) {
            authoritativePrice = typeof productDoc.basePrice === 'number' ? productDoc.basePrice : productDoc.price
            if (productDoc.title) resolvedBaseTitle = productDoc.title
          }
        } catch {
          try {
            const bySlug = await payload.find({
              collection: 'products',
              where: { slug: { equals: prodId } },
              limit: 1,
            })
            if (bySlug.docs.length > 0) {
              const doc = bySlug.docs[0] as any
              authoritativePrice = typeof doc.basePrice === 'number' ? doc.basePrice : doc.price
              if (doc.title) resolvedBaseTitle = doc.title
            }
          } catch {}
        }
      }

      // 2. Check Variant (Override price and obtain variant details)
      let variantDoc: any = null
      if (variantId) {
        try {
          variantDoc = await payload.findByID({
            collection: 'product-variants',
            id: variantId,
          })
          if (variantDoc && typeof variantDoc.price === 'number') {
            authoritativePrice = variantDoc.price
          }
          if (variantDoc?.title) {
            variantTitle = variantDoc.title
          }
          // If parent product was not resolved yet, resolve from variant relationship
          if (!resolvedBaseTitle && variantDoc?.product) {
            try {
              if (typeof variantDoc.product === 'object' && variantDoc.product?.title) {
                resolvedBaseTitle = variantDoc.product.title
              } else if (typeof variantDoc.product === 'string') {
                const parentDoc: any = await payload.findByID({
                  collection: 'products',
                  id: variantDoc.product,
                })
                if (parentDoc?.title) resolvedBaseTitle = parentDoc.title
              }
            } catch {}
          }
        } catch {}
      }

      // 3. Fallback to authoritative static catalog
      if (authoritativePrice === null || !resolvedBaseTitle) {
        const staticMatch = COSMETIC_PRODUCTS.find(
          (p) => p.id === prodId || p.slug === prodId || (item.title && p.title.toLowerCase().includes(item.title.toLowerCase()))
        )
        if (staticMatch) {
          if (authoritativePrice === null) authoritativePrice = staticMatch.price
          if (!resolvedBaseTitle) resolvedBaseTitle = staticMatch.title
        } else if (prodId.includes('shampoo')) {
          if (authoritativePrice === null) authoritativePrice = 399
          if (!resolvedBaseTitle) resolvedBaseTitle = 'LOVIXA Botanical Refreshing Shampoo'
        } else if (prodId.includes('oil') || prodId.includes('hairoil')) {
          if (authoritativePrice === null) authoritativePrice = 299
          if (!resolvedBaseTitle) resolvedBaseTitle = 'LOVIXA 14 Herbs Rosemary Hair Oil'
        } else if (prodId.includes('duo') || prodId.includes('combo')) {
          if (authoritativePrice === null) authoritativePrice = 649
          if (!resolvedBaseTitle) resolvedBaseTitle = 'LOVIXA Complete Ritual Duo Set (200ml + 100ml)'
        } else {
          if (authoritativePrice === null) authoritativePrice = Math.max(0, Number(item.price) || 0)
        }
      }

      // Compose authoritative title preserving the product name
      let authoritativeTitle = item.title || item.name || resolvedBaseTitle || 'LOVIXA Product'
      if (resolvedBaseTitle) {
        if (variantTitle && !resolvedBaseTitle.toLowerCase().includes(variantTitle.toLowerCase())) {
          authoritativeTitle = `${resolvedBaseTitle} (${variantTitle})`
        } else {
          authoritativeTitle = resolvedBaseTitle
        }
      }

      verifiedItems.push({
        ...item,
        productId: prodId,
        variantId,
        title: authoritativeTitle,
        price: authoritativePrice,
        quantity,
        optionsSummary: variantTitle || item.optionsSummary || undefined,
      })
    }

    const calculatedSubtotal = verifiedItems.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.quantity),
      0
    )

    // Authoritative Coupon Recomputation (COUP-019, SEC-004)
    let calculatedDiscountTotal = 0
    let matchedCouponDoc: any = null
    let isFreeShippingCoupon = false

    if (couponCode) {
      const cleanCode = String(couponCode).trim().toUpperCase()
      try {
        const coupons = await payload.find({
          collection: 'coupons',
          where: { code: { equals: cleanCode } },
          limit: 1,
          depth: 0,
          overrideAccess: true,
        })

        const candidateDoc = coupons.docs.length > 0 ? coupons.docs[0] : null
        const evaluation = evaluateCouponValidation({
          couponDoc: candidateDoc,
          rawCode: cleanCode,
          subtotal: calculatedSubtotal,
          phone: cleanPhone,
          email: customerEmail,
        })

        if (evaluation.ok) {
          matchedCouponDoc = candidateDoc
          calculatedDiscountTotal = evaluation.data.discount
          isFreeShippingCoupon = evaluation.isFreeShipping
        } else if (evaluation.status === 400) {
          return NextResponse.json({ error: evaluation.error }, { status: 400 })
        }
      } catch (couponErr) {
        console.warn('Coupon pre-order check notice:', couponErr)
      }
    }
    calculatedDiscountTotal = Math.round(calculatedDiscountTotal * 100) / 100

    // Authoritative Shipping Calculation
    const freeShippingThreshold = typeof storeSettings?.shipping?.freeShippingThreshold === 'number'
      ? storeSettings.shipping.freeShippingThreshold
      : (Number(process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD) || 999)
    const flatShippingRate = typeof storeSettings?.shipping?.flatRate === 'number'
      ? storeSettings.shipping.flatRate
      : (Number(process.env.NEXT_PUBLIC_SHIPPING_FLAT_RATE) || 99)

    const calculatedShippingTotal = isFreeShippingCoupon || calculatedSubtotal >= freeShippingThreshold
      ? 0
      : flatShippingRate

    // Dynamic Authoritative Tax Calculation (Phase 5 GST & StoreSettings sync)
    const taxEnabled = storeSettings?.tax?.enabled !== false
    const taxRatePercent = typeof storeSettings?.tax?.ratePercentage === 'number' ? storeSettings.tax.ratePercentage : 18
    const taxRate = taxRatePercent / 100
    const pricesIncludeTax = storeSettings?.tax?.pricesIncludeTax !== false

    const taxableAmount = Math.max(0, calculatedSubtotal - calculatedDiscountTotal)
    // Standard 18% GST calculation on price: ₹649 * 18% = ₹116.82, ₹399 * 18% = ₹71.82
    const calculatedTaxTotal = taxEnabled ? Math.round(taxableAmount * taxRate * 100) / 100 : 0

    const taxOnTop = taxEnabled && !pricesIncludeTax ? calculatedTaxTotal : 0
    const calculatedGrandTotal = Math.max(
      0,
      Math.round((calculatedSubtotal - calculatedDiscountTotal + calculatedShippingTotal + taxOnTop) * 100) / 100
    )

    const finalCurrency = currency || 'INR'
    const finalGrandTotal = calculatedGrandTotal
    const finalSubtotal = calculatedSubtotal
    const finalDiscountTotal = calculatedDiscountTotal
    const finalShippingTotal = calculatedShippingTotal
    const finalTaxTotal = calculatedTaxTotal
    const finalItems = verifiedItems

    let customerAppliedRate = 1
    let storeBaseTotal = calculatedGrandTotal
    let currencyBreakdown: any[] = []

    try {
      const supported = storeSettings?.supportedCurrencies || []
      const defaultCurrencies = [
        { code: 'INR', symbol: '₹', exchangeRate: 1 },
        { code: 'USD', symbol: '$', exchangeRate: 0.012 },
        { code: 'EUR', symbol: '€', exchangeRate: 0.011 },
        { code: 'GBP', symbol: '£', exchangeRate: 0.0095 },
      ]
      const currenciesList = supported && supported.length > 0 ? supported : defaultCurrencies

      const currentCurrOpt = currenciesList.find(
        (c: any) => c.code.toUpperCase() === (currency || 'INR').toUpperCase()
      )
      customerAppliedRate = currentCurrOpt?.exchangeRate || 1
      storeBaseTotal = Number((calculatedGrandTotal / customerAppliedRate).toFixed(2))

      currencyBreakdown = currenciesList.map((c: any) => ({
        code: c.code,
        symbol: c.symbol,
        total: Number((storeBaseTotal * (c.exchangeRate || 1)).toFixed(2)),
        exchangeRate: Number(c.exchangeRate || 1),
      }))
    } catch (e) {
      console.warn('Currency breakdown warning:', e)
    }

    // Authenticate user from verified session cookie/headers BEFORE any customer/order binding
    const requestHeaders = await headers()
    let authUser: any = null
    try {
      const authRes = await payload.auth({ headers: requestHeaders })
      authUser = authRes.user
    } catch {}

    // Reject unauthenticated customerId spoofing or mismatched authenticated customerId
    if (!authUser && body.customerId) {
      return NextResponse.json(
        { error: 'Forbidden: customerId cannot be specified without authentication.' },
        { status: 403 },
      )
    }
    if (authUser && body.customerId && String(body.customerId) !== String(authUser.id)) {
      return NextResponse.json(
        { error: 'Forbidden: customerId does not match the signed-in account.' },
        { status: 403 },
      )
    }

    // Verified account ID only when authenticated (never match users by unverified email)
    const customerUserId: string | undefined = authUser?.id ? String(authUser.id) : undefined

    // Check if we should reuse an existing order (prevent duplicate records & IDOR on retry/back)
    let existingOrder: any = null
    if (existingOrderId) {
      let found: any = null
      try {
        found = await payload.findByID({
          collection: 'orders',
          id: existingOrderId,
          overrideAccess: true,
        })
      } catch {
        return NextResponse.json({ error: 'Order not found.' }, { status: 404 })
      }

      if (!found) {
        return NextResponse.json({ error: 'Order not found.' }, { status: 404 })
      }

      const ownerId =
        found.customer && typeof found.customer === 'object' ? found.customer.id : found.customer
      if (ownerId) {
        if (!authUser || String(ownerId) !== String(authUser.id)) {
          return NextResponse.json(
            { error: 'Forbidden: you do not own this order.' },
            { status: 403 },
          )
        }
      } else {
        const suppliedGuestToken =
          typeof body.guestAccessToken === 'string' ? body.guestAccessToken.trim() : ''
        const storedGuestToken =
          typeof found.guestAccessToken === 'string' ? found.guestAccessToken : ''
        const tokenMatches =
          Boolean(suppliedGuestToken && storedGuestToken) &&
          safeTokenCompare(suppliedGuestToken, storedGuestToken) &&
          (!storedGuestToken.includes('.') ||
            verifySignedGuestToken(String(found.orderNumber || ''), suppliedGuestToken))

        if (!tokenMatches) {
          return NextResponse.json(
            { error: 'Forbidden: valid guestAccessToken required to update this order.' },
            { status: 403 },
          )
        }
      }

      if (
        found.paymentStatus === 'unpaid' ||
        found.paymentStatus === 'pending' ||
        found.orderStatus === 'awaiting_confirmation'
      ) {
        existingOrder = found
      }
    }

    // Generate unique human-readable order number (LVX-YYYY-XXXX) or reuse existing
    const orderNumber =
      existingOrder?.orderNumber ||
      `LVX-${new Date().getFullYear()}-${randomInt(1000, 10000)}`

    const isFree = Number(finalGrandTotal) <= 0
    const paymentData: any = {}

    // Validate Stock Inventory before creating order
    const stockCheck = await validateItemsStock(payload, finalItems)
    if (!stockCheck.valid) {
      return NextResponse.json({ error: stockCheck.message || 'Item is out of stock' }, { status: 400 })
    }

    // Format delivery address cleanly
    const house = shippingAddress?.house || ''
    const street = shippingAddress?.street || shippingAddress?.address || ''
    const landmark = shippingAddress?.landmark || ''
    const fullStreetAddress = [house, street, landmark].filter(Boolean).join(', ') || 'Standard Delivery'

    const formattedAddress = {
      firstName: shippingAddress?.firstName || name.split(' ')[0] || '',
      lastName: shippingAddress?.lastName || name.split(' ').slice(1).join(' ') || '',
      house,
      street,
      landmark,
      address: fullStreetAddress,
      city: shippingAddress?.city || 'City',
      state: shippingAddress?.state || '',
      postalCode: rawPincode || '00000',
      country: shippingAddress?.country || 'India',
    }

    // Generate WhatsApp Message & Click-to-Chat Deep Link
    const businessWhatsAppNumber =
      storeSettings?.whatsappCheckout?.businessNumber ||
      process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ||
      '919712460509'

    const whatsappMessage = generateWhatsAppOrderMessage(
      {
        orderNumber,
        customerName: name,
        customerMobile: cleanPhone,
        customerEmail: customerEmail?.trim() || undefined,
        items: finalItems.map((item: any) => ({
          title: item.title,
          optionsSummary: item.optionsSummary,
          variantTitle: item.variantTitle,
          quantity: Number(item.quantity) || 1,
          price: Number(item.price) || 0,
        })),
        subtotal: finalSubtotal,
        shippingTotal: finalShippingTotal,
        discountTotal: finalDiscountTotal,
        couponCode,
        taxTotal: finalTaxTotal,
        grandTotal: finalGrandTotal,
        currencySymbol,
        shippingAddress: {
          house: formattedAddress.house,
          street: formattedAddress.street,
          landmark: formattedAddress.landmark,
          city: formattedAddress.city,
          state: formattedAddress.state,
          pincode: formattedAddress.postalCode,
          country: formattedAddress.country,
        },
      },
      {
        orderMessageHeader: storeSettings?.whatsappCheckout?.orderMessageHeader,
        orderMessageNote: storeSettings?.whatsappCheckout?.orderMessageNote,
        orderMessageFooter: storeSettings?.whatsappCheckout?.orderMessageFooter,
        customOrderTemplate: storeSettings?.whatsappCheckout?.customOrderTemplate,
        storeName: storeSettings?.storeName,
      }
    )

    const whatsappUrl = buildWhatsAppClickToChatUrl(businessWhatsAppNumber, whatsappMessage)

    // Signed cryptographic guest access token bound to orderNumber
    const guestAccessToken = existingOrder?.guestAccessToken || issueSignedGuestToken(orderNumber)

    // Assemble complete order document
    const orderData = {
      orderNumber,
      guestAccessToken,
      customer: customerUserId || undefined,
      customerEmail: customerEmail?.trim() || undefined,
      customerName: name,
      customerPhone: cleanPhone,
      items: finalItems.map((item: any) => ({
        productId: String(item.productId),
        variantId: item.variantId ? String(item.variantId) : undefined,
        title: item.title,
        price: Number(item.price),
        quantity: Number(item.quantity),
        image: item.image,
        optionsSummary: item.optionsSummary,
      })),
      subtotal: Number(finalSubtotal),
      discountTotal: Number(finalDiscountTotal),
      couponCode: couponCode || undefined,
      shippingTotal: Number(finalShippingTotal),
      taxTotal: Number(finalTaxTotal),
      grandTotal: Number(finalGrandTotal),
      currency: finalCurrency,
      baseCurrency: baseCurrencyCode,
      baseGrandTotal: storeBaseTotal,
      exchangeRate: customerAppliedRate,
      currencyBreakdown,
      orderStatus: isFree
        ? ('confirmed' as const)
        : ('awaiting_confirmation' as const),
      paymentStatus: (isFree ? 'paid' : 'unpaid') as 'unpaid' | 'paid',
      paymentProvider: isFree ? ('free' as const) : (paymentProvider as 'whatsapp_manual' | 'cod' | 'razorpay' | 'stripe'),
      paymentIntentId: paymentData.id || undefined,
      fulfillmentStatus: isFree ? ('processing' as const) : ('unfulfilled' as const),
      shippingAddress: formattedAddress,
      adminNotes: `Order placed via WhatsApp Click-to-Chat. Awaiting customer confirmation and manual UPI payment. Official WhatsApp: +${businessWhatsAppNumber}`,
    }

    // Matched coupon was authoritatively verified prior to order creation

    let orderRecord: any
    if (existingOrder) {
      orderRecord = await payload.update({
        collection: 'orders',
        id: existingOrder.id,
        overrideAccess: true,
        data: orderData,
      })
    } else {
      orderRecord = await payload.create({
        collection: 'orders',
        overrideAccess: true,
        data: orderData,
      })
    }

    // Atomically increment coupon usedCount and record customer usage log
    if (matchedCouponDoc && (!existingOrder || !existingOrder.couponCode)) {
      try {
        const updatedUsedBy = [
          ...(matchedCouponDoc.usedBy || []),
          {
            phone: cleanPhone,
            email: customerEmail?.trim() || undefined,
            orderNumber,
            usedAt: new Date().toISOString(),
          },
        ]
        await payload.update({
          collection: 'coupons',
          id: matchedCouponDoc.id,
          overrideAccess: true,
          data: {
            usedCount: (matchedCouponDoc.usedCount || 0) + 1,
            usedBy: updatedUsedBy,
          },
        })
      } catch (couponUpdateErr) {
        console.warn('Coupon counter increment notice:', couponUpdateErr)
      }
    }

    // For Free Orders: immediately decrement stock & dispatch email if email provided
    if (isFree) {
      await decrementItemsStock(payload, items)

      if (customerEmail) {
        try {
          await sendOrderConfirmationEmail({
            to: customerEmail,
            orderNumber,
            customerName: name,
            grandTotal: finalGrandTotal,
            items,
          })
        } catch (e) {
          console.warn('Email send notice:', e)
        }
      }
    }

    return NextResponse.json({
      success: true,
      orderNumber,
      orderId: orderRecord.id,
      guestAccessToken,
      whatsappUrl,
      whatsappMessage,
      businessNumber: businessWhatsAppNumber,
      orderStatus: orderData.orderStatus,
      paymentStatus: orderData.paymentStatus,
    })
  } catch (error: any) {
    console.error('Checkout API error:', error)
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 })
  }
}
