import crypto from 'node:crypto'

function getSigningSecret(): string {
  return process.env.PAYLOAD_SECRET || process.env.REVALIDATE_SECRET || 'lovixa-local-guest-token-secret'
}

export function safeTokenCompare(a: string, b: string): boolean {
  if (!a || !b) return false
  const bufA = Buffer.from(a, 'utf8')
  const bufB = Buffer.from(b, 'utf8')
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

/**
 * Generates an HMAC-signed opaque guest order token (`<nonce>.<sig>`) bound to `orderNumber`.
 */
export function issueSignedGuestToken(orderNumber: string): string {
  const nonce = crypto.randomBytes(24).toString('hex')
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(`${orderNumber}:${nonce}`)
    .digest('hex')
  return `${nonce}.${sig}`
}

/**
 * Validates a signed guest access token against `orderNumber` using constant-time comparison.
 */
export function verifySignedGuestToken(orderNumber: string, token: string): boolean {
  if (!orderNumber || !token || typeof token !== 'string') return false
  const parts = token.split('.')
  if (parts.length !== 2) return false
  const [nonce, sig] = parts
  if (!nonce || !sig || nonce.length < 32) return false

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(`${orderNumber}:${nonce}`)
    .digest('hex')
  return safeTokenCompare(sig, expectedSig)
}
