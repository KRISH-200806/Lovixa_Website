import { buildAboutLayoutFromLegacy } from '@/lib/cms/about-migration'
import { DEFAULT_FAQS, DEFAULT_FAQ_CATEGORIES } from '@/lib/cms/faq-defaults'
import { hasRichTextContent, type PageBlockData, type PageDocument } from '@/lib/cms/pages-utils'

export interface PolicyPageDefaults {
  breadcrumb: string
  badge: string
  title: string
  highlightTitle: string
  subtitle: string
  imageUrl: string
  imageAlt: string
  fallbackSection: { heading: string; content: string }
}

export const POLICY_PAGE_DEFAULTS: Record<string, PolicyPageDefaults> = {
  'privacy-policy': {
    breadcrumb: 'Privacy Policy',
    badge: 'DATA INTEGRITY & TRUST',
    title: 'Data Privacy & Trust,',
    highlightTitle: 'Your Privacy is Sacred to Us',
    subtitle:
      'Understand how LOVIXA COSMETIC handles, protects, and respects your personal customer data.',
    imageUrl: '/images/lovixa-panoramic-hero.jpg',
    imageAlt: 'LOVIXA Privacy Policy',
    fallbackSection: {
      heading: '1. Our Privacy Commitment',
      content:
        'At LOVIXA COSMETIC, your privacy and trust are sacred. We collect only information that is strictly required to process your orders, ship your packages, and provide personalized customer assistance.',
    },
  },
  'shipping-policy': {
    breadcrumb: 'Shipping Policy',
    badge: 'DELIVERY & DISPATCH',
    title: 'Prompt Pan-India Delivery,',
    highlightTitle: 'Dispatched Fast With Care',
    subtitle:
      'Explore dispatch schedules, delivery timelines across India, tracking, and trusted courier partners.',
    imageUrl: '/images/lovixa-hero-banner-products.jpg',
    imageAlt: 'LOVIXA Shipping Policy',
    fallbackSection: {
      heading: '1. Processing & Dispatch Timeframe',
      content:
        'Every LOVIXA order is inspected and hand-packed with protective cushioning to ensure your amber bottles arrive in pristine condition.',
    },
  },
  'return-refund-policy': {
    breadcrumb: 'Return & Replacement Policy',
    badge: 'PEACE OF MIND COMMITMENT',
    title: 'Peace of Mind,',
    highlightTitle: 'Return & Transit Replacement Policy',
    subtitle:
      'Understand our hygiene standards, transit damage replacement guarantee, and replacement procedure.',
    imageUrl: '/images/lovixa-hero-banner-products.jpg',
    imageAlt: 'LOVIXA Return and Replacement Policy',
    fallbackSection: {
      heading: '1. Hygiene & Cosmetic Safety Guidelines',
      content:
        'Due to the personal nature and strict hygiene standards applicable to cosmetic and hair care products, opened or unsealed items cannot be returned or restocked once used.',
    },
  },
  'terms-conditions': {
    breadcrumb: 'Terms & Conditions',
    badge: 'TERMS OF SERVICE',
    title: 'Transparency & Trust,',
    highlightTitle: 'Terms of Service & Usage',
    subtitle:
      'Clear conditions and guidelines for shopping, browsing, and ordering at LOVIXA COSMETIC.',
    imageUrl: '/images/lovixa-panoramic-hero.jpg',
    imageAlt: 'LOVIXA Terms and Conditions',
    fallbackSection: {
      heading: '1. Acceptance of Terms',
      content:
        'By accessing, browsing, or purchasing from LOVIXA COSMETIC, you agree to comply with and be bound by these Terms and Conditions.',
    },
  },
}

function extractUploadId(media: unknown): string | number | undefined {
  if (media === null || media === undefined) return undefined
  if (typeof media === 'string' || typeof media === 'number') return media
  if (typeof media === 'object' && 'id' in media) {
    const id = (media as { id?: unknown }).id
    if (typeof id === 'string' || typeof id === 'number') return id
  }
  return undefined
}

function resolveMedia(media: unknown, forStorage: boolean) {
  return forStorage ? extractUploadId(media) : media || undefined
}

export function buildContactLayoutFromLegacy(
  page: Partial<PageDocument> | null | undefined,
  options?: { forStorage?: boolean },
): PageBlockData[] {
  const forStorage = Boolean(options?.forStorage)
  const info = page?.contactInfo
  const headerImage = resolveMedia(page?.headerImage, forStorage)

  const socialLinks =
    info?.socialLinks && info.socialLinks.length > 0
      ? info.socialLinks.map((s) => ({ platform: s.platform, url: s.url }))
      : [
          {
            platform: 'facebook' as const,
            url: 'https://www.facebook.com/p/Lovixa-Harbel-Care-61574511437687/',
          },
          {
            platform: 'instagram' as const,
            url: 'https://www.instagram.com/lovixa_cosmetic',
          },
        ]

  return [
    {
      blockType: 'heroBanner',
      anchorId: 'hero',
      parentBreadcrumbLabel: 'Help & Support',
      parentBreadcrumbLink: '/faq',
      breadcrumbLabel: 'Contact Us',
      badge: page?.badge || 'GET IN TOUCH',
      title: page?.title || "We're Here For You,",
      highlightTitle: page?.highlightTitle || 'Connect with LOVIXA Concierge',
      subtitle:
        page?.subtitle ||
        'Have questions regarding your order, formulations, or rituals? Our dedicated beauty team is ready to assist.',
      ...(headerImage ? { image: headerImage } : {}),
      imageUrl: page?.headerImageUrl || '/images/lovixa-panoramic-hero.jpg',
      imageAlt: page?.title || 'Contact LOVIXA Support',
    },
    {
      blockType: 'contactSection',
      anchorId: 'contact-details',
      heading: 'Send Us A Message',
      submitButtonLabel: 'Submit Message',
      introSubtitle:
        info?.introSubtitle ||
        'Fill the form below and one of our concierge team members will respond within 24 business hours to assist you with your routine or order inquiries.',
      phone: info?.phone || '+91 97124 60509',
      supportHours: info?.supportHours || 'Mon - Sat: 10:00 AM – 6:00 PM',
      email: info?.email || 'lovixacosmetic@gmail.com',
      emailNote: info?.emailNote || 'Dedicated support within 24 business hours',
      address:
        info?.address ||
        'Yogi Chowk Rd, Jai Bhawani Society, Punagam, Varachha, Surat, Gujarat 395011',
      whatsappNumber: info?.whatsappNumber || '919712460509',
      whatsappCardHeading: 'Direct WhatsApp Concierge',
      whatsappCardSubtitle:
        'Quick assistance with order status, product routines, or dispatch inquiries.',
      whatsappButtonLabel: 'Chat Now',
      mapEyebrow: 'OUR REGISTERED LOCATION',
      mapHeading: 'Find LOVIXA in Surat, Gujarat',
      mapButtonLabel: 'Get Directions',
      showcaseImageUrl: '/images/contact-us-image.webp',
      showcaseImageAlt: 'LOVIXA Customer Concierge & Assistance',
      socialLinks,
    },
    {
      blockType: 'newsletter',
      anchorId: 'newsletter',
      heading: 'JOIN THE LOVIXA FAMILY',
      subheading:
        'Get 10% off your first order + exclusive offers, beauty tips, and early access to new launches',
      emailPlaceholder: 'Enter your email address',
      buttonText: 'SUBSCRIBE',
    },
  ]
}

export function buildFaqLayoutFromLegacy(
  page: Partial<PageDocument> | null | undefined,
  options?: { forStorage?: boolean },
): PageBlockData[] {
  const forStorage = Boolean(options?.forStorage)
  const headerImage = resolveMedia(page?.headerImage, forStorage)
  const rawItems =
    page?.faqItems && page.faqItems.length > 0 ? page.faqItems : DEFAULT_FAQS

  return [
    {
      blockType: 'heroBanner',
      anchorId: 'hero',
      parentBreadcrumbLabel: 'Help & Support',
      parentBreadcrumbLink: '/contact',
      breadcrumbLabel: 'FAQs',
      badge: page?.badge || 'CLEAR & HONEST ANSWERS',
      title: page?.title || 'Got Questions?',
      highlightTitle: page?.highlightTitle || 'Frequently Asked Questions',
      subtitle:
        page?.subtitle ||
        'Everything you need to know about our hair care formulations, everyday rituals, ordering, and delivery.',
      ...(headerImage ? { image: headerImage } : {}),
      imageUrl: page?.headerImageUrl || '/images/lovixa-hero-banner-products.jpg',
      imageAlt: page?.title || 'LOVIXA FAQ and Knowledge',
    },
    {
      blockType: 'faqAccordion',
      anchorId: 'faq-list',
      enableCategoryFilter: true,
      categories: DEFAULT_FAQ_CATEGORIES.map((c) => ({ value: c.value, label: c.label })),
      items: rawItems.map((item) => ({
        question: item.question,
        answer: item.answer,
        category: item.category || 'all',
      })),
    },
    {
      blockType: 'ctaBanner',
      anchorId: 'faq-support-cta',
      variant: 'compact',
      heading: 'Still have questions?',
      subtitle:
        'Our concierge team is always delighted to assist you with order questions or personalized routine advice.',
      buttonText: 'Email Support',
      buttonLink: 'mailto:lovixacosmetic@gmail.com',
      secondaryButtonText: 'Contact Page',
      secondaryButtonLink: '/contact',
      showPolicyNavigation: true,
    },
  ]
}

export function buildPolicyLayoutFromLegacy(
  slug: string,
  page: Partial<PageDocument> | null | undefined,
  options?: { forStorage?: boolean },
): PageBlockData[] {
  const canonicalSlug =
    slug === 'refund-policy'
      ? 'return-refund-policy'
      : slug === 'terms'
        ? 'terms-conditions'
        : slug
  const defaults = POLICY_PAGE_DEFAULTS[canonicalSlug] || POLICY_PAGE_DEFAULTS['privacy-policy']
  const forStorage = Boolean(options?.forStorage)
  const headerImage = resolveMedia(page?.headerImage, forStorage)
  const hasRich = hasRichTextContent(page?.content)
  const hasSections = Boolean(page?.sections && page.sections.length > 0)

  const blocks: PageBlockData[] = [
    {
      blockType: 'heroBanner',
      anchorId: 'hero',
      breadcrumbLabel: defaults.breadcrumb,
      badge: page?.badge || defaults.badge,
      title: page?.title || defaults.title,
      highlightTitle: page?.highlightTitle || defaults.highlightTitle,
      subtitle: page?.subtitle || defaults.subtitle,
      ...(headerImage ? { image: headerImage } : {}),
      imageUrl: page?.headerImageUrl || defaults.imageUrl,
      imageAlt: page?.title || defaults.imageAlt,
    },
  ]

  if (hasRich) {
    blocks.push({
      blockType: 'richText',
      anchorId: 'rich-content',
      variant: 'card',
      content: page!.content,
    })
  }

  const sections = hasSections
    ? page!.sections!.map((s) => ({ heading: s.heading, content: s.content }))
    : !hasRich
      ? [defaults.fallbackSection]
      : []

  blocks.push({
    blockType: 'policySections',
    anchorId: 'policy-clauses',
    variant: 'clean',
    lastUpdated: page?.lastUpdated || undefined,
    sections,
    showPolicyNavigation: true,
  })

  return blocks
}

export function buildGenericLayoutFromLegacy(
  page: Partial<PageDocument> | null | undefined,
  options?: { forStorage?: boolean },
): PageBlockData[] {
  if (!page) return []
  const forStorage = Boolean(options?.forStorage)
  const headerImage = resolveMedia(page.headerImage, forStorage)
  const hasRich = hasRichTextContent(page.content)
  const hasSections = Boolean(page.sections && page.sections.length > 0)

  const blocks: PageBlockData[] = [
    {
      blockType: 'heroBanner',
      anchorId: 'hero',
      breadcrumbLabel: page.title || page.slug || 'Page',
      badge: page.badge || 'LOVIXA COSMETIC',
      title: page.title || 'LOVIXA COSMETIC',
      highlightTitle: page.highlightTitle || undefined,
      subtitle: page.subtitle || undefined,
      ...(headerImage ? { image: headerImage } : {}),
      imageUrl: page.headerImageUrl || '/images/lovixa-panoramic-hero.jpg',
      imageAlt: page.title || 'LOVIXA COSMETIC',
    },
  ]

  if (hasRich) {
    blocks.push({
      blockType: 'richText',
      anchorId: 'rich-content',
      variant: 'card',
      content: page.content,
    })
  }

  if (hasSections || page.lastUpdated) {
    blocks.push({
      blockType: 'policySections',
      anchorId: 'page-sections',
      variant: 'accent',
      lastUpdated: page.lastUpdated || undefined,
      sections: hasSections
        ? page.sections!.map((s) => ({ heading: s.heading, content: s.content }))
        : [],
      showPolicyNavigation: true,
    })
  }

  if (page.faqItems && page.faqItems.length > 0) {
    blocks.push({
      blockType: 'faqAccordion',
      anchorId: 'faq-list',
      heading: 'Frequently Asked Questions',
      enableCategoryFilter: false,
      items: page.faqItems.map((f) => ({
        question: f.question,
        answer: f.answer,
        category: f.category || 'all',
      })),
    })
  }

  return blocks
}

export function buildLayoutFromLegacyForSlug(
  slug: string,
  page: Partial<PageDocument> | null | undefined,
  options?: { forStorage?: boolean },
): PageBlockData[] {
  switch (slug) {
    case 'about':
    case 'our-story':
      return buildAboutLayoutFromLegacy(page, options)
    case 'contact':
      return buildContactLayoutFromLegacy(page, options)
    case 'faq':
      return buildFaqLayoutFromLegacy(page, options)
    case 'privacy-policy':
    case 'shipping-policy':
    case 'return-refund-policy':
    case 'refund-policy':
    case 'terms-conditions':
    case 'terms':
      return buildPolicyLayoutFromLegacy(slug, page, options)
    default:
      return buildGenericLayoutFromLegacy(page, options)
  }
}

export type PageMigrationPlan =
  | { action: 'skip'; reason: 'not-found' | 'layout-already-populated'; existingBlockCount?: number }
  | { action: 'migrate'; layout: PageBlockData[] }

export function planPageMigration(args: {
  slug: string
  publishedDoc?: Partial<PageDocument> | null
  draftDoc?: Partial<PageDocument> | null
}): PageMigrationPlan {
  const doc = args.publishedDoc || args.draftDoc
  if (!doc) {
    return { action: 'skip', reason: 'not-found' }
  }

  const publishedBlocks = Array.isArray(args.publishedDoc?.layout)
    ? args.publishedDoc!.layout!.length
    : 0
  const draftBlocks = Array.isArray(args.draftDoc?.layout)
    ? args.draftDoc!.layout!.length
    : 0

  if (publishedBlocks > 0 || draftBlocks > 0) {
    return {
      action: 'skip',
      reason: 'layout-already-populated',
      existingBlockCount: Math.max(publishedBlocks, draftBlocks),
    }
  }

  return {
    action: 'migrate',
    layout: buildLayoutFromLegacyForSlug(args.slug, doc, { forStorage: true }),
  }
}

export const planContactMigration = (args: {
  publishedDoc?: Partial<PageDocument> | null
  draftDoc?: Partial<PageDocument> | null
}) => planPageMigration({ slug: 'contact', ...args })

export const planFaqMigration = (args: {
  publishedDoc?: Partial<PageDocument> | null
  draftDoc?: Partial<PageDocument> | null
}) => planPageMigration({ slug: 'faq', ...args })

export const planPolicyMigration = (
  slug: 'privacy-policy' | 'shipping-policy' | 'return-refund-policy' | 'terms-conditions',
  args: {
    publishedDoc?: Partial<PageDocument> | null
    draftDoc?: Partial<PageDocument> | null
  },
) => planPageMigration({ slug, ...args })
