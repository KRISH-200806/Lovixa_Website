import { NextRequest, NextResponse } from 'next/server'
import { getMediaUrl } from '@/utils/getMediaUrl'
import type { Redirect } from '@/payload-types'

/**
 * Canonical-host redirect + CMS-managed redirect lookup. Do NOT duplicate the
 * canonical-host redirect as a `redirects()` entry in next.config.mjs —
 * running both causes ERR_TOO_MANY_REDIRECTS. Security headers live in
 * next.config.mjs, not here — keep them in one place.
 */
const CANONICAL_HOST = (() => {
  const candidates = [process.env.NEXT_PUBLIC_SITE_URL, process.env.NEXT_PUBLIC_SERVER_URL]
  for (const raw of candidates) {
    if (!raw) continue
    try {
      const parsed = new URL(raw.startsWith('http') ? raw : `https://${raw}`)
      if (parsed.hostname !== 'localhost' && parsed.hostname !== '127.0.0.1') {
        if (parsed.hostname.toLowerCase() === 'lovixacosmetic.com') {
          return 'www.lovixacosmetic.com'
        }
        return parsed.host
      }
    } catch {
      // Ignore malformed env var
    }
  }
  return ''
})()

// Paths that should never trigger a redirect-collection lookup — the lookup
// itself calls /api/redirects, so excluding /api avoids a request loop, and
// /admin/_next/media are never meaningfully "redirected" content.
const SKIP_REDIRECT_LOOKUP = /^\/(api|admin|_next|media|sitemap\.xml|robots\.txt|llms\.txt)(\/|$)/

async function findRedirect(request: NextRequest): Promise<string | null> {
  if (SKIP_REDIRECT_LOOKUP.test(request.nextUrl.pathname)) return null

  try {
    const lookupUrl = new URL('/api/redirects', request.nextUrl.origin)
    lookupUrl.searchParams.set('where[from][equals]', request.nextUrl.pathname)
    lookupUrl.searchParams.set('limit', '1')
    lookupUrl.searchParams.set('depth', '1')

    const res = await fetch(lookupUrl, { next: { revalidate: 60 } })
    if (!res.ok) return null

    const data = (await res.json()) as { docs?: Redirect[] }
    const redirect = data.docs?.[0]
    if (!redirect?.to) return null

    if (redirect.to.type === 'custom' && redirect.to.url) return redirect.to.url

    if (redirect.to.type === 'reference' && redirect.to.reference) {
      const ref = redirect.to.reference as {
        relationTo?: string
        value?: string | { slug?: string; url?: string }
      }
      if (ref.relationTo === 'media') {
        const url = getMediaUrl(ref.value as Parameters<typeof getMediaUrl>[0])
        return url || null
      }
      if (ref.relationTo === 'products' && ref.value) {
        const slug = typeof ref.value === 'object' ? ref.value.slug : ref.value
        return slug ? `/products/${slug}` : null
      }
      if (ref.relationTo === 'categories' && ref.value) {
        const slug = typeof ref.value === 'object' ? ref.value.slug : ref.value
        return slug ? `/collections/${slug}` : null
      }
      if (ref.relationTo === 'blog-posts' && ref.value) {
        const slug = typeof ref.value === 'object' ? ref.value.slug : ref.value
        return slug ? `/blog/${slug}` : null
      }
    }

    return null
  } catch (err) {
    console.error('[middleware] redirect lookup failed:', err instanceof Error ? err.message : err)
    return null
  }
}

export async function middleware(request: NextRequest) {
  const rawHost = request.headers.get('host') || ''
  const host = rawHost.toLowerCase()
  const isLocal = host.startsWith('localhost') || host.startsWith('127.0.0.1')
  const isVercelPreview = host.endsWith('.vercel.app')
  const proto = request.headers.get('x-forwarded-proto') || request.nextUrl.protocol.replace(':', '')

  // Enforce HTTPS & canonical www host in production without breaking localhost or Vercel preview URLs
  if (CANONICAL_HOST && !isLocal && !isVercelPreview && (host !== CANONICAL_HOST.toLowerCase() || proto === 'http')) {
    const url = request.nextUrl.clone()
    url.host = CANONICAL_HOST
    url.protocol = 'https'
    return NextResponse.redirect(url, 308)
  }

  const destination = await findRedirect(request)
  if (destination) {
    const url = destination.startsWith('http') ? new URL(destination) : request.nextUrl.clone()
    if (!destination.startsWith('http')) url.pathname = destination
    // Prevent redirect loop if destination equals current URL
    if (url.pathname !== request.nextUrl.pathname || url.host !== request.nextUrl.host) {
      return NextResponse.redirect(url, 308)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Skip static assets and Next internals — only run on page/API requests.
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
