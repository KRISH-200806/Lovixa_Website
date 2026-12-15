export interface PageSection {
  id?: string
  heading: string
  content: string
}

export interface BrandPillar {
  id?: string
  iconType?: 'leaf' | 'shield' | 'sparkles' | 'heart'
  title: string
  desc: string
}

export interface CommitmentCard {
  id?: string
  title: string
  desc: string
}

export interface ContactSocialLink {
  id?: string
  platform: 'facebook' | 'instagram' | 'youtube' | 'linkedin'
  url: string
}

export interface FAQItem {
  id?: string
  question: string
  answer: string
  category?: 'all' | 'products' | 'usage' | 'orders' | 'shipping' | string
}

export interface PageBlockData {
  id?: string | null
  blockName?: string | null
  blockType: string
  anchorId?: string | null
  [key: string]: unknown
}

export interface PageDocument {
  id: string
  title: string
  slug: string
  _status?: 'draft' | 'published'
  isPublished?: boolean
  layout?: PageBlockData[] | null
  badge?: string
  highlightTitle?: string
  subtitle?: string
  headerImage?: any
  headerImageUrl?: string
  lastUpdated?: string
  content?: any
  sections?: PageSection[]
  faqItems?: FAQItem[]
  aboutStory?: {
    editorialPurposeBadge?: string
    editorialHeading?: string
    editorialText?: string
    storyBadge?: string
    storyHeading?: string
    storyParagraph1?: string
    storyParagraph2?: string
    storyImage?: any
    storyImageUrl?: string
    storyButtonText?: string
    storyButtonLink?: string
    storySecondaryButtonText?: string
    storySecondaryButtonLink?: string
    pillarsBadge?: string
    pillarsHeading?: string
    pillarsSubtitle?: string
    brandPillars?: BrandPillar[]
    commitments?: CommitmentCard[]
    showcaseImage?: any
    showcaseImageUrl?: string
    ctaBadge?: string
    ctaHeading?: string
    ctaSubtitle?: string
    ctaButtonText?: string
    ctaButtonLink?: string
  }
  contactInfo?: {
    phone?: string
    supportHours?: string
    email?: string
    emailNote?: string
    address?: string
    whatsappNumber?: string
    introSubtitle?: string
    socialLinks?: ContactSocialLink[]
  }
  seo?: {
    metaTitle?: string
    metaDescription?: string
    focusKeywords?: string
    canonicalUrl?: string
    ogImage?: any
    noIndex?: boolean
  }
  updatedAt?: string
  createdAt?: string
}

/**
 * Checks whether a Payload CMS Lexical RichText document actually contains non-empty text content.
 * Pure helper safe for both Server and Client components.
 */
export function hasRichTextContent(content: any): boolean {
  if (!content || typeof content !== 'object') return false
  const root = content.root
  if (!root || !Array.isArray(root.children) || root.children.length === 0) return false

  const hasTextInNodes = (nodes: any[]): boolean => {
    for (const node of nodes) {
      if (node.text && typeof node.text === 'string' && node.text.trim().length > 0) {
        return true
      }
      if (Array.isArray(node.children) && node.children.length > 0) {
        if (hasTextInNodes(node.children)) return true
      }
    }
    return false
  }

  return hasTextInNodes(root.children)
}
