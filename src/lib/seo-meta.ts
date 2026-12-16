import type { Metadata } from 'next'
import {
  DEFAULT_OG_IMAGE_PATH,
  SITE_NAME,
  buildCanonicalUrl,
  toAbsoluteMediaUrl,
} from '@/lib/seo-constants'
import { fitSeoDescription, fitSeoTitle } from '@/lib/seo/validation'

export function resolveSeoTitle(metaTitle: unknown, fallbackTitle: string) {
  if (typeof metaTitle === 'string' && metaTitle.trim()) return metaTitle.trim()
  return fallbackTitle
}

export function resolveSeoDescription(metaDescription: unknown, fallbackDescription: string) {
  if (typeof metaDescription === 'string' && metaDescription.trim()) return metaDescription.trim()
  return fallbackDescription
}

export function resolveSeoImage(metaImage: unknown, fallbackImage: string) {
  if (typeof metaImage === 'string' && metaImage.trim()) return metaImage.trim()
  if (metaImage && typeof metaImage === 'object' && 'url' in metaImage) {
    const url = (metaImage as { url?: unknown }).url
    if (typeof url === 'string' && url.trim()) return url.trim()
  }
  return fallbackImage
}

/**
 * Prevents duplicate `| LOVIXA COSMETIC` suffix from layout `title.template`
 * when a CMS or page title already includes the brand name.
 */
export function formatMetadataTitle(rawTitle: string): Metadata['title'] {
  const clean = rawTitle.trim()
  if (/lovixa/i.test(clean)) {
    return { absolute: clean }
  }
  return clean
}

export interface BuildPageMetadataInput {
  title: string
  description: string
  path: string
  customCanonical?: string | null
  baseUrlOverride?: string | null
  keywords?: string | string[] | null
  image?: string | null
  imageAlt?: string | null
  ogTitle?: string | null
  ogDescription?: string | null
  ogType?: 'website' | 'article'
  twitterCard?: 'summary_large_image' | 'summary'
  noIndex?: boolean
  publishedTime?: string
  modifiedTime?: string
  authors?: string[]
  tags?: string[]
}

export function buildPageMetadata(input: BuildPageMetadataInput): Metadata {
  const canonical = buildCanonicalUrl(input.path, input.customCanonical, input.baseUrlOverride)
  const rawImage = input.image || DEFAULT_OG_IMAGE_PATH
  const ogImageUrl = toAbsoluteMediaUrl(rawImage, input.baseUrlOverride)
  const ogTitle = (input.ogTitle && input.ogTitle.trim()) || input.title
  const ogDescription = (input.ogDescription && input.ogDescription.trim()) || input.description
  const imageAlt = (input.imageAlt && input.imageAlt.trim()) || `${input.title} — ${SITE_NAME}`

  return {
    title: formatMetadataTitle(input.title),
    description: input.description,
    ...(input.keywords ? { keywords: input.keywords } : {}),
    alternates: {
      canonical,
    },
    robots: input.noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
            'max-video-preview': -1,
          },
        },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: canonical,
      siteName: SITE_NAME,
      locale: 'en_IN',
      type: input.ogType || 'website',
      ...(input.ogType === 'article'
        ? {
            publishedTime: input.publishedTime,
            modifiedTime: input.modifiedTime,
            authors: input.authors,
            tags: input.tags,
          }
        : {}),
      images: ogImageUrl
        ? [
            {
              url: ogImageUrl,
              secureUrl: ogImageUrl.startsWith('https://') ? ogImageUrl : undefined,
              width: 1200,
              height: 630,
              alt: imageAlt,
            },
          ]
        : undefined,
    },
    twitter: {
      card: input.twitterCard || 'summary_large_image',
      title: ogTitle,
      description: ogDescription,
      images: ogImageUrl ? [ogImageUrl] : undefined,
    },
  }
}

export interface ProductMetadataInput {
  title: string
  size?: string
  shortDescription?: string
  isPublished?: boolean
  images?: Array<{ url: string; alt?: string }>
  seo?: {
    metaTitle?: string
    metaDescription?: string
    focusKeywords?: string
    canonicalUrl?: string
    ogImage?: string
    noIndex?: boolean
  }
}

export function buildProductPageMetadata(
  product: ProductMetadataInput | null | undefined,
  slug: string,
  baseUrlOverride?: string | null,
): Metadata {
  if (!product || product.isPublished === false) {
    return {
      title: 'Product Not Found',
      description: 'The requested product could not be found.',
      robots: { index: false, follow: false },
    }
  }

  const sizeSuffix = product.size ? ` (${product.size})` : ''
  const fallbackTitle = fitSeoTitle(`${product.title}${sizeSuffix}`)
  const title = product.seo?.metaTitle?.trim() || fallbackTitle

  const fallbackDescription = fitSeoDescription(
    product.shortDescription?.trim() ||
      `Shop ${product.title}${sizeSuffix} online from LOVIXA COSMETIC. Crafted with botanical ingredients for everyday hair care across India.`,
  )
  const description = product.seo?.metaDescription?.trim() || fallbackDescription

  const primaryImage =
    product.seo?.ogImage ||
    (product.images && product.images.length > 0 ? product.images[0].url : undefined)
  const imageAlt =
    (product.images && product.images[0]?.alt) || `${product.title} — LOVIXA COSMETIC`

  return buildPageMetadata({
    title,
    description,
    path: `/products/${slug}`,
    customCanonical: product.seo?.canonicalUrl,
    baseUrlOverride,
    keywords: product.seo?.focusKeywords,
    image: primaryImage,
    imageAlt,
    noIndex: Boolean(product.seo?.noIndex),
  })
}
