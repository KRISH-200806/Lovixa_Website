import { draftMode } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const draft = await draftMode()
  draft.disable()

  const rawRedirect = (request.nextUrl.searchParams.get('redirect') || '/').trim()
  const safeRedirect =
    rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/'

  return NextResponse.redirect(new URL(safeRedirect, request.nextUrl.origin))
}
