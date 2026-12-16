import {
  DEFAULT_LOGO_PATH,
  SITE_NAME,
  buildCanonicalUrl,
  getCanonicalBaseUrl,
  toAbsoluteMediaUrl,
} from '@/lib/seo-constants'

export interface ProductReviewJsonLdInput {
  authorName: string
  rating: number
  title?: string
  comment: string
  createdAt?: string
}

export function generateProductJsonLd({
  title,
  description,
  images,
  sku,
  price,
  currency = 'INR',
  availability = 'InStock',
  brandName = SITE_NAME,
  ratingValue,
  reviewCount,
  reviews,
  url,
}: {
  title: string
  description: string
  images: string[]
  sku?: string
  price: number
  currency?: string
  availability?: 'InStock' | 'OutOfStock' | 'PreOrder'
  brandName?: string
  ratingValue?: number
  reviewCount?: number
  reviews?: ProductReviewJsonLdInput[]
  url?: string
}) {
  const absoluteImages = images
    .map((img) => toAbsoluteMediaUrl(img))
    .filter((img): img is string => Boolean(img))

  const canonicalUrl = url ? buildCanonicalUrl(url, url) : undefined

  const hasVerifiedRatings =
    typeof reviewCount === 'number' &&
    reviewCount > 0 &&
    typeof ratingValue === 'number' &&
    ratingValue > 0

  const verifiedReviewNodes =
    Array.isArray(reviews) && reviews.length > 0
      ? reviews.slice(0, 10).map((rev) => ({
          '@type': 'Review',
          author: {
            '@type': 'Person',
            name: rev.authorName,
          },
          reviewRating: {
            '@type': 'Rating',
            ratingValue: String(rev.rating),
            bestRating: '5',
            worstRating: '1',
          },
          ...(rev.title ? { name: rev.title } : {}),
          reviewBody: rev.comment,
          ...(rev.createdAt ? { datePublished: rev.createdAt.split('T')[0] } : {}),
        }))
      : undefined

  return {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name: title,
    ...(absoluteImages.length > 0 ? { image: absoluteImages } : {}),
    description,
    ...(sku ? { sku } : {}),
    brand: {
      '@type': 'Brand',
      name: brandName,
    },
    offers: {
      '@type': 'Offer',
      ...(canonicalUrl ? { url: canonicalUrl } : {}),
      priceCurrency: currency,
      price: Number(price || 0).toFixed(2),
      availability: `https://schema.org/${availability}`,
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: brandName,
      },
    },
    // Only emit aggregateRating and review when genuine verified reviews exist
    ...(hasVerifiedRatings
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: ratingValue.toFixed(1),
            reviewCount: String(reviewCount),
          },
        }
      : {}),
    ...(verifiedReviewNodes && verifiedReviewNodes.length > 0 ? { review: verifiedReviewNodes } : {}),
  }
}

export function generateBreadcrumbJsonLd(items: Array<{ name: string; item?: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((crumb, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: crumb.name,
      ...(crumb.item ? { item: buildCanonicalUrl(crumb.item, crumb.item) } : {}),
    })),
  }
}

export function generateOrganizationJsonLd({
  name = SITE_NAME,
  legalName,
  url,
  logo = DEFAULT_LOGO_PATH,
  contactEmail = 'lovixacosmetic@gmail.com',
  contactPhone = '+91 97124 60509',
  streetAddress = 'Yogi Chowk Rd, Jai Bhawani Society, Punagam, Varachha',
  addressLocality = 'Surat',
  addressRegion = 'Gujarat',
  postalCode = '395011',
  addressCountry = 'IN',
  socialLinks = [
    'https://www.instagram.com/lovixa_cosmetic',
    'https://www.facebook.com/p/Lovixa-Harbel-Care-61574511437687/',
    'https://wa.me/919712460509',
  ],
}: {
  name?: string
  legalName?: string
  url?: string
  logo?: string
  contactEmail?: string
  contactPhone?: string
  streetAddress?: string
  addressLocality?: string
  addressRegion?: string
  postalCode?: string
  addressCountry?: string
  socialLinks?: string[]
} = {}) {
  const baseUrl = getCanonicalBaseUrl(url)
  const cleanSocials = Array.from(new Set(socialLinks.filter((s) => Boolean(s && s.trim()))))

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${baseUrl}/#organization`,
    name,
    ...(legalName ? { legalName } : {}),
    url: baseUrl,
    logo: toAbsoluteMediaUrl(logo, baseUrl),
    address: {
      '@type': 'PostalAddress',
      streetAddress,
      addressLocality,
      addressRegion,
      postalCode,
      addressCountry,
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: contactPhone,
      contactType: 'customer service',
      email: contactEmail,
      availableLanguage: ['en', 'hi', 'gu'],
    },
    ...(cleanSocials.length > 0 ? { sameAs: cleanSocials } : {}),
  }
}

export function generateWebSiteJsonLd({
  url,
  name = SITE_NAME,
}: {
  url?: string
  name?: string
} = {}) {
  const baseUrl = getCanonicalBaseUrl(url)
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${baseUrl}/#website`,
    name,
    url: baseUrl,
    publisher: {
      '@id': `${baseUrl}/#organization`,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: `${baseUrl}/products?search={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  }
}

export function generateFaqJsonLd(faqs: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }
}

export function generateCollectionPageJsonLd({
  name,
  description,
  url,
  items,
  dateModified,
}: {
  name: string
  description: string
  url: string
  items?: Array<{ name: string; url: string }>
  dateModified?: string
}) {
  const canonicalUrl = buildCanonicalUrl(url, url)
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url: canonicalUrl,
    ...(dateModified ? { dateModified } : {}),
    ...(items && items.length > 0
      ? {
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: items.map((item, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: item.name,
              url: buildCanonicalUrl(item.url, item.url),
            })),
          },
        }
      : {}),
  }
}

export function generateWebPageJsonLd({
  name,
  description,
  url,
  type = 'WebPage',
  datePublished,
  dateModified,
  image,
}: {
  name: string
  description: string
  url: string
  type?: 'WebPage' | 'AboutPage' | 'ContactPage'
  datePublished?: string
  dateModified?: string
  image?: string
}) {
  const canonicalUrl = buildCanonicalUrl(url, url)
  const baseUrl = getCanonicalBaseUrl()
  const absoluteImage = image ? toAbsoluteMediaUrl(image, baseUrl) : ''
  return {
    '@context': 'https://schema.org',
    '@type': type,
    name,
    description,
    url: canonicalUrl,
    ...(absoluteImage ? { primaryImageOfPage: { '@type': 'ImageObject', url: absoluteImage } } : {}),
    ...(datePublished ? { datePublished } : {}),
    ...(dateModified ? { dateModified } : {}),
    isPartOf: {
      '@type': 'WebSite',
      '@id': `${baseUrl}/#website`,
      name: SITE_NAME,
      url: baseUrl,
    },
  }
}

export function generateHowToJsonLd({
  name,
  description,
  url,
  image,
  totalTime,
  steps,
}: {
  name: string
  description: string
  url: string
  image?: string
  totalTime?: string
  steps: Array<{ name?: string; text: string }>
}) {
  const cleanSteps = steps
    .map((s) => ({
      name: s.name?.trim(),
      text: s.text?.trim(),
    }))
    .filter((s) => Boolean(s.text))

  if (cleanSteps.length < 2) return null

  const baseUrl = getCanonicalBaseUrl()
  const canonicalUrl = buildCanonicalUrl(url, url, baseUrl)
  const absoluteImage = image ? toAbsoluteMediaUrl(image, baseUrl) : ''

  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name,
    description,
    url: canonicalUrl,
    ...(absoluteImage ? { image: absoluteImage } : {}),
    ...(totalTime ? { totalTime } : {}),
    step: cleanSteps.map((s, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      ...(s.name ? { name: s.name } : {}),
      text: s.text,
    })),
  }
}

export function generateBlogPostingJsonLd({
  headline,
  description,
  url,
  image,
  logo = DEFAULT_LOGO_PATH,
  datePublished,
  dateModified,
  authorName = 'LOVIXA Botanical Research Team',
  keywords,
  articleSection,
  wordCount,
}: {
  headline: string
  description: string
  url: string
  image?: string
  logo?: string
  datePublished?: string
  dateModified?: string
  authorName?: string
  keywords?: string[]
  articleSection?: string
  wordCount?: number
}) {
  const canonicalUrl = buildCanonicalUrl(url, url)
  const baseUrl = getCanonicalBaseUrl()
  const absoluteImage = toAbsoluteMediaUrl(image || '/images/lovixa-og.jpg', baseUrl)
  const absoluteLogo = toAbsoluteMediaUrl(logo || DEFAULT_LOGO_PATH, baseUrl)
  const isOrgAuthor = /lovixa|team|editorial|research/i.test(authorName)

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline,
    description,
    inLanguage: 'en-IN',
    ...(absoluteImage ? { image: [absoluteImage] } : {}),
    ...(datePublished ? { datePublished } : {}),
    ...(dateModified || datePublished ? { dateModified: dateModified || datePublished } : {}),
    ...(typeof wordCount === 'number' && wordCount > 0 ? { wordCount } : {}),
    author: {
      '@type': isOrgAuthor ? 'Organization' : 'Person',
      name: authorName,
      ...(isOrgAuthor ? { url: baseUrl } : {}),
    },
    publisher: {
      '@type': 'Organization',
      '@id': `${baseUrl}/#organization`,
      name: SITE_NAME,
      url: baseUrl,
      logo: {
        '@type': 'ImageObject',
        url: absoluteLogo,
      },
    },
    ...(articleSection ? { articleSection } : {}),
    ...(keywords && keywords.length > 0 ? { keywords: keywords.join(', ') } : {}),
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
  }
}
