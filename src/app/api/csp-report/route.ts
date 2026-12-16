import { NextRequest, NextResponse } from 'next/server'

/**
 * Receives Content-Security-Policy-Report-Only violation reports during staged rollout.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null)
    const report = body?.['csp-report'] || body?.[0]?.body || body
    if (report && process.env.NODE_ENV !== 'test') {
      const blocked = report['blocked-uri'] || report.blockedURL || 'unknown'
      const violated = report['violated-directive'] || report.effectiveDirective || 'unknown'
      const docUri = report['document-uri'] || report.documentURL || 'unknown'
      console.warn(`[CSP-Report-Only] ${violated} blocked ${blocked} on ${docUri}`)
    }
  } catch {
    // Ignore malformed CSP beacons cleanly
  }
  return new NextResponse(null, { status: 204 })
}
