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

const REDIRECT_CACHE_TTL_MS = 60_000
const redirectCache = new Map<string, { dest: string | null; expiry: number }>()

const SKIP_NORMALIZATION_PREFIXES = /^\/(api|admin|_next|media|images|seo-report|sitemap\.xml|robots\.txt|llms\.txt|manifest\.webmanifest)(\/|$)/
const FILE_EXTENSION_RE = /\.[a-z0-9]{1,8}$/i

export function normalizeStorefrontPathname(pathname: string): string {
  if (!pathname || pathname === '/') return '/'
  if (SKIP_NORMALIZATION_PREFIXES.test(pathname)) return pathname
  if (FILE_EXTENSION_RE.test(pathname)) return pathname

  let normalized = pathname.replace(/\/+$/, '') || '/'
  normalized = normalized.toLowerCase()
  return normalized
}

async function findRedirect(request: NextRequest, lookupPathname: string): Promise<string | null> {
  if (request.method !== 'GET' && request.method !== 'HEAD') return null
  if (SKIP_REDIRECT_LOOKUP.test(lookupPathname)) return null

  const now = Date.now()
  const cached = redirectCache.get(lookupPathname)
  if (cached && cached.expiry > now) {
    return cached.dest
  }

  try {
    const lookupUrl = new URL('/api/redirects', request.nextUrl.origin)
    lookupUrl.searchParams.set('where[from][equals]', lookupPathname)
    lookupUrl.searchParams.set('limit', '1')
    lookupUrl.searchParams.set('depth', '1')

    const res = await fetch(lookupUrl, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(800),
    })
    if (!res.ok) return null

    const data = (await res.json()) as { docs?: Redirect[] }
    const redirect = data.docs?.[0]
    let resolved: string | null = null

    if (redirect?.to) {
      if (redirect.to.type === 'custom' && redirect.to.url) {
        resolved = redirect.to.url
      } else if (redirect.to.type === 'reference' && redirect.to.reference) {
        const ref = redirect.to.reference as {
          relationTo?: string
          value?: string | { slug?: string; url?: string }
        }
        if (ref.relationTo === 'media') {
          resolved = getMediaUrl(ref.value as Parameters<typeof getMediaUrl>[0]) || null
        } else if (ref.relationTo === 'products' && ref.value) {
          const slug = typeof ref.value === 'object' ? ref.value.slug : ref.value
          resolved = slug ? `/products/${slug}` : null
        } else if (ref.relationTo === 'categories' && ref.value) {
          const slug = typeof ref.value === 'object' ? ref.value.slug : ref.value
          resolved = slug ? `/collections/${slug}` : null
        } else if (ref.relationTo === 'blog-posts' && ref.value) {
          const slug = typeof ref.value === 'object' ? ref.value.slug : ref.value
          resolved = slug ? `/blog/${slug}` : null
        } else if (ref.relationTo === 'pages' && ref.value) {
          const slug = typeof ref.value === 'object' ? ref.value.slug : ref.value
          resolved = slug ? (slug === 'home' ? '/' : `/${slug}`) : null
        }
      }
    }

    if (redirectCache.size > 500) redirectCache.clear()
    redirectCache.set(lookupPathname, { dest: resolved, expiry: now + REDIRECT_CACHE_TTL_MS })
    return resolved
  } catch {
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

  const rawPathname = request.nextUrl.pathname
  const normalizedPathname = normalizeStorefrontPathname(rawPathname)

  // Check CMS redirects against normalized path (so /OLD-SLUG/ resolves in 1 hop instead of 2)
  const destination = await findRedirect(request, normalizedPathname)
  if (destination) {
    const url = new URL(destination, request.url)
    if (!url.search && request.nextUrl.search) {
      url.search = request.nextUrl.search
    }
    const destHost = url.host.toLowerCase()
    const reqHost = (request.headers.get('host') || request.nextUrl.host).toLowerCase()
    // Prevent redirect loop if destination equals current URL
    if (url.pathname !== rawPathname || destHost !== reqHost) {
      return NextResponse.redirect(url, 308)
    }
  }

  // Enforce lowercase + no trailing slash on public storefront routes (GET/HEAD) preserving query string
  if (
    (request.method === 'GET' || request.method === 'HEAD') &&
    normalizedPathname !== rawPathname
  ) {
    const url = new URL(request.url)
    url.pathname = normalizedPathname
    return NextResponse.redirect(url, 308)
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
