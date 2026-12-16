import React from 'react'
import { SITE_NAME, SITE_URL } from '@/lib/seo-constants'

export interface FaqItem {
  question: string
  answer: string
}

export interface BreadcrumbItem {
  name: string
  path: string
}

export function safeJsonLdStringify(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

export function organizationSchema(opts?: { logoPath?: string; sameAs?: string[] }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    ...(opts?.logoPath
      ? { logo: opts.logoPath.startsWith('http') ? opts.logoPath : `${SITE_URL}${opts.logoPath}` }
      : {}),
    ...(opts?.sameAs?.length ? { sameAs: opts.sameAs } : {}),
  }
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
  }
}

export function breadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  }
}

export function faqPageSchema(items: FaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  }
}

export function articleSchema(opts: {
  headline: string
  description?: string
  path: string
  imageUrl?: string
  datePublished?: string
  dateModified?: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: opts.headline,
    description: opts.description,
    url: `${SITE_URL}${opts.path}`,
    ...(opts.imageUrl ? { image: [opts.imageUrl] } : {}),
    ...(opts.datePublished ? { datePublished: opts.datePublished } : {}),
    ...(opts.dateModified ? { dateModified: opts.dateModified } : {}),
    publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
  }
}

export type JsonLdNode = object | null | undefined | false

/**
 * Single centralized server-side JSON-LD renderer.
 * Safely escapes `<` as `\u003c` to prevent closing-tag injection inside `<script>`.
 */
export function JsonLd({ data }: { data: JsonLdNode | JsonLdNode[] }) {
  const rawList = Array.isArray(data) ? data : [data]
  const items = rawList.filter((item): item is object => Boolean(item && typeof item === 'object'))
  if (items.length === 0) return null

  return (
    <>
      {items.map((item, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(item) }}
        />
      ))}
    </>
  )
}
