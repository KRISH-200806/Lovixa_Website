import { NextResponse } from 'next/server'
import type { BasePayload } from 'payload'
import { isAdminOrEditor } from '@/access/cms'

/**
 * Enforces staff/editor/admin authentication + role check on /api/seo-reports/* endpoints.
 * Returns 401 when unauthenticated and 403 for customer accounts.
 */
export async function requireSeoReportStaff(
  payload: BasePayload,
  headers: Headers,
): Promise<{ user: any; errorResponse?: undefined } | { user?: undefined; errorResponse: NextResponse }> {
  const { user } = await payload.auth({ headers })
  if (!user) {
    return { errorResponse: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  }
  if (!isAdminOrEditor({ req: { user } as any })) {
    return { errorResponse: NextResponse.json({ error: 'Forbidden: staff access required.' }, { status: 403 }) }
  }
  return { user }
}
