import { draftMode, headers } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getPayloadCached } from '@/lib/cms/get-payload-cached'
import { isDraftPreviewAuthorized } from '@/lib/cms/preview'
import { isValidPageSlug } from '@/lib/cms/slug'
import type { UserWithRole } from '@/access/cms'

export async function GET(request: NextRequest) {
  const payload = await getPayloadCached()
  const requestHeaders = await headers()
  const { user } = await payload.auth({ headers: requestHeaders })

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized. Admin or editor login required.' }, { status: 401 })
  }

  if (!isDraftPreviewAuthorized(user as UserWithRole)) {
    return NextResponse.json({ error: 'Forbidden. Admin or editor role required for draft preview.' }, { status: 403 })
  }

  const rawSlug = (request.nextUrl.searchParams.get('slug') || 'about').trim()
  const safeSlug = rawSlug.replace(/^\/+/, '')

  if (!isValidPageSlug(safeSlug)) {
    return NextResponse.json({ error: 'Invalid page slug.' }, { status: 400 })
  }

  const draft = await draftMode()
  draft.enable()

  const targetUrl = new URL(`/${safeSlug}`, request.nextUrl.origin)
  return NextResponse.redirect(targetUrl)
}
