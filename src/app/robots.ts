import type { MetadataRoute } from 'next'
import { getCanonicalBaseUrl } from '@/lib/seo-constants'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getCanonicalBaseUrl(process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_SERVER_URL)

  const disallowPaths = [
    '/admin/',
    '/admin',
    '/api/',
    '/account',
    '/checkout',
    '/cart',
    '/login',
    '/register',
    '/wishlist',
    '/setup',
    '/seo-report',
  ]

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: disallowPaths,
      },
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: disallowPaths,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
