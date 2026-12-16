import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { withPayload } from '@payloadcms/next/withPayload'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

/** @type {import('next').NextConfig} */
const customR2Origin = (() => {
  try {
    const raw = process.env.R2_PUBLIC_URL || process.env.S3_PUBLIC_URL
    if (raw && !raw.includes('your-') && !raw.includes('YOUR_')) {
      return new URL(raw).origin
    }
  } catch {}
  return null
})()

const customR2Host = customR2Origin ? new URL(customR2Origin).hostname : null

const cspReportOnlyDirectives = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com https://js.stripe.com https://www.googletagmanager.com https://www.google-analytics.com https://connect.facebook.net https://maps.googleapis.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  `img-src 'self' data: blob: https://*.r2.dev https://*.r2.cloudflarestorage.com https://media.lovixacosmetic.com https://lovixacosmetic.com ${customR2Origin || ''} https://www.google-analytics.com https://www.facebook.com https://maps.gstatic.com https://maps.googleapis.com https://lh3.googleusercontent.com`.replace(/\s+/g, ' ').trim(),
  "font-src 'self' data: https://fonts.gstatic.com",
  `connect-src 'self' https://api.razorpay.com https://lumberjack.razorpay.com https://checkout.razorpay.com https://api.stripe.com https://www.google-analytics.com https://analytics.google.com https://www.facebook.com https://connect.facebook.net https://*.r2.cloudflarestorage.com https://*.r2.dev https://media.lovixacosmetic.com ${customR2Origin || ''}`.replace(/\s+/g, ' ').trim(),
  'frame-src \'self\' https://api.razorpay.com https://checkout.razorpay.com https://js.stripe.com https://hooks.stripe.com https://www.google.com https://maps.google.com',
  `media-src 'self' blob: https://*.r2.dev https://*.r2.cloudflarestorage.com https://media.lovixacosmetic.com ${customR2Origin || ''}`.replace(/\s+/g, ' ').trim(),
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://api.razorpay.com https://checkout.razorpay.com",
  "frame-ancestors 'self'",
  'report-uri /api/csp-report',
].join('; ')

const nextConfig = {
  compress: true,
  outputFileTracingRoot: __dirname,
  reactStrictMode: true,
  skipTrailingSlashRedirect: true,
  serverExternalPackages: ['prettier', '@payloadcms/db-postgres', '@payloadcms/drizzle'],
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.r2.cloudflarestorage.com',
      },
      {
        protocol: 'https',
        hostname: '*.r2.dev',
      },
      {
        protocol: 'https',
        hostname: 'media.lovixacosmetic.com',
      },
      {
        protocol: 'https',
        hostname: 'lovixacosmetic.com',
      },
      ...(customR2Host
        ? [
            {
              protocol: 'https',
              hostname: customR2Host,
            },
          ]
        : []),
      {
        protocol: 'http',
        hostname: 'localhost',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains; preload',
          },
          {
            key: 'Content-Security-Policy-Report-Only',
            value: cspReportOnlyDirectives,
          },
        ],
      },
      {
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ]
  },
  async redirects() {
    return [
      {
        source: '/collections',
        destination: '/products',
        permanent: true,
      },
      {
        source: '/terms',
        destination: '/terms-conditions',
        permanent: true,
      },
      {
        source: '/refund-policy',
        destination: '/return-refund-policy',
        permanent: true,
      },
      {
        source: '/our-story',
        destination: '/about',
        permanent: true,
      },
    ]
  },
}

const payloadConfig = withPayload(nextConfig)

// Migrate deprecated experimental.turbo added by @payloadcms/next@3.24 to turbopack for Next 15.5+
if (payloadConfig.experimental?.turbo) {
  const { turbo, ...restExperimental } = payloadConfig.experimental
  payloadConfig.turbopack = {
    ...(payloadConfig.turbopack || {}),
    ...turbo,
    resolveAlias: {
      ...(payloadConfig.turbopack?.resolveAlias || {}),
      ...(turbo.resolveAlias || {}),
    },
  }
  payloadConfig.experimental = restExperimental
}

export default payloadConfig
