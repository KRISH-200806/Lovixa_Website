import crypto from 'node:crypto'

function getOtpSecret(): string {
  return process.env.PAYLOAD_SECRET || process.env.REVALIDATE_SECRET || 'lovixa-local-otp-secret'
}

export const MAX_OTP_ATTEMPTS = 5

export function generateNumericOtp(): string {
  return crypto.randomInt(100000, 1000000).toString()
}

export function hashOtpSecret(value: string): string {
  return crypto
    .createHmac('sha256', getOtpSecret())
    .update(value)
    .digest('hex')
}

export function safeHashEqual(a: string, b: string): boolean {
  if (!a || !b) return false
  const bufA = Buffer.from(a, 'utf8')
  const bufB = Buffer.from(b, 'utf8')
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

export function encodeOtpToken(otp: string, attempts = 0): string {
  return `otphash:${hashOtpSecret(otp)}:${attempts}`
}

export function parseOtpToken(stored: string | null | undefined): { hash: string; attempts: number } | null {
  if (!stored || !stored.startsWith('otphash:')) return null
  const parts = stored.split(':')
  if (parts.length !== 3) return null
  const attempts = Number.parseInt(parts[2], 10)
  return {
    hash: parts[1],
    attempts: Number.isFinite(attempts) ? attempts : 0,
  }
}

export function encodeResetToken(resetToken: string): string {
  return `verifiedhash:${hashOtpSecret(resetToken)}`
}

export function parseResetTokenHash(stored: string | null | undefined): string | null {
  if (!stored || !stored.startsWith('verifiedhash:')) return null
  return stored.slice('verifiedhash:'.length) || null
}
