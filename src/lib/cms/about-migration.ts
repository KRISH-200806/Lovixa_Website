import { hasRichTextContent, type PageBlockData, type PageDocument } from '@/lib/cms/pages-utils'

const DEFAULT_BRAND_PILLARS = [
  {
    iconType: 'leaf' as const,
    title: 'Botanical Simplicity',
    desc: 'Selected plant extracts, nourishing oils, and gentle surfactants designed to care for hair and skin naturally.',
  },
  {
    iconType: 'shield' as const,
    title: 'Formulation Transparency',
    desc: 'Clear ingredient profiles, pH-conscious balances, and formulas free from harsh sulfates and parabens.',
  },
  {
    iconType: 'sparkles' as const,
    title: 'Mindful Daily Rituals',
    desc: 'Beauty care that transforms everyday washing and moisturizing into peaceful, restoring self-care moments.',
  },
  {
    iconType: 'heart' as const,
    title: 'Dedicated Customer Care',
    desc: 'Authentic support, transparent shipping policies, and a commitment to your genuine satisfaction.',
  },
]

function extractUploadId(media: unknown): string | number | undefined {
  if (media === null || media === undefined) return undefined
  if (typeof media === 'string' || typeof media === 'number') return media
  if (typeof media === 'object' && 'id' in media) {
    const id = (media as { id?: unknown }).id
    if (typeof id === 'string' || typeof id === 'number') return id
  }
  return undefined
}

/**
 * Converts legacy About page fields (and exact default fallbacks when fields are empty/null)
 * into an ordered array of modular Page blocks without any content loss.
 */
export function buildAboutLayoutFromLegacy(
  page: Partial<PageDocument> | null | undefined,
  options?: { forStorage?: boolean },
): PageBlockData[] {
  const forStorage = Boolean(options?.forStorage)
  const story = page?.aboutStory

  const resolveMediaForBlock = (media: unknown) =>
    forStorage ? extractUploadId(media) : media || undefined

  const blocks: PageBlockData[] = [
    {
      blockType: 'heroBanner',
      anchorId: 'hero',
      badge: page?.badge || 'OUR PHILOSOPHY',
      title: page?.title || 'Beauty Inspired by Nature.',
      highlightTitle: page?.highlightTitle || 'Thoughtfully Yours.',
      subtitle:
        page?.subtitle ||
        'At LOVIXA COSMETIC, we believe daily care should be simple, honest, and grounded in pure botanical nourishment.',
      breadcrumbLabel: 'Our Story',
      ...(resolveMediaForBlock(page?.headerImage)
        ? { image: resolveMediaForBlock(page?.headerImage) }
        : {}),
      imageUrl: page?.headerImageUrl || '/images/lovixa-story.jpg',
      imageAlt: page?.title || 'LOVIXA Cosmetic Botanical Story',
    },
    {
      blockType: 'richText',
      anchorId: 'our-purpose',
      variant: 'editorial',
      eyebrow: story?.editorialPurposeBadge || 'OUR PURPOSE',
      heading:
        story?.editorialHeading ||
        'Care that feels thoughtful, gentle, and authentically personal.',
      subheading:
        story?.editorialText ||
        'LOVIXA COSMETIC was created to offer an unhurried, gentle approach to modern personal care. We bring together natural plant extracts and proven cosmetic ingredients to create products that enhance your everyday routine without empty promises or overwhelming complexity.',
    },
    {
      blockType: 'splitStory',
      anchorId: 'the-lovixa-difference',
      badge: story?.storyBadge || 'THE LOVIXA DIFFERENCE',
      heading:
        story?.storyHeading ||
        'Formulated for real hair and skin, designed for everyday confidence.',
      paragraphs: [
        {
          text:
            story?.storyParagraph1 ||
            "We believe your beauty routine shouldn't feel complicated. Whether it is our rosemary-infused botanical shampoo, cold-pressed hair oil, or gentle daily skin essentials, each LOVIXA formula is created to wash cleanly, moisturize deeply, and feel wonderful on your body.",
        },
        {
          text:
            story?.storyParagraph2 ||
            'We focus on what matters most: gentle cleansing agents, nourishing plant oils, balanced pH levels, and clear usage guidance so you can care for yourself with complete peace of mind.',
        },
      ],
      ...(resolveMediaForBlock(story?.storyImage)
        ? { image: resolveMediaForBlock(story?.storyImage) }
        : {}),
      imageUrl: story?.storyImageUrl || '/images/about-follower.webp',
      imageAlt: 'LOVIXA Lifestyle & Self-Care',
      imagePosition: 'left',
      primaryButtonText: story?.storyButtonText || 'Explore Collection',
      primaryButtonLink: story?.storyButtonLink || '/products',
      secondaryButtonText: story?.storySecondaryButtonText || 'Get in Touch',
      secondaryButtonLink: story?.storySecondaryButtonLink || '/contact',
    },
    {
      blockType: 'featureGrid',
      anchorId: 'our-commitments',
      variant: 'pillars',
      badge: story?.pillarsBadge || 'OUR COMMITMENTS',
      heading: story?.pillarsHeading || 'What Guides Every Formula',
      subtitle:
        story?.pillarsSubtitle ||
        'Honest beauty care based on transparency, botanical integrity, and respectful customer relationships.',
      items: (story?.brandPillars && story.brandPillars.length > 0
        ? story.brandPillars
        : DEFAULT_BRAND_PILLARS
      ).map((pillar) => ({
        iconType: pillar.iconType || 'leaf',
        title: pillar.title,
        description: pillar.desc,
      })),
    },
  ]

  if (story?.commitments && story.commitments.length > 0) {
    blocks.push({
      blockType: 'featureGrid',
      anchorId: 'brand-commitments',
      variant: 'compact',
      items: story.commitments.map((c) => ({
        iconType: 'none',
        title: c.title,
        description: c.desc,
      })),
    })
  }

  if (page?.sections && page.sections.length > 0) {
    blocks.push({
      blockType: 'policySections',
      anchorId: 'additional-sections',
      sections: page.sections.map((sec) => ({
        heading: sec.heading,
        content: sec.content,
      })),
      showPolicyNavigation: false,
    })
  }

  if (hasRichTextContent(page?.content)) {
    blocks.push({
      blockType: 'richText',
      anchorId: 'editorial-content',
      variant: 'card',
      content: page!.content,
    })
  }

  blocks.push({
    blockType: 'showcaseBanner',
    anchorId: 'showcase',
    ...(resolveMediaForBlock(story?.showcaseImage)
      ? { image: resolveMediaForBlock(story?.showcaseImage) }
      : {}),
    imageUrl: story?.showcaseImageUrl || '/images/about-all-products.webp',
    imageAlt: 'LOVIXA Botanical Formulations Showcase',
  })

  blocks.push({
    blockType: 'ctaBanner',
    anchorId: 'concierge-cta',
    badge: story?.ctaBadge || 'HERE FOR YOU',
    heading:
      story?.ctaHeading || 'Have a Question About Our Formulations?',
    subtitle:
      story?.ctaSubtitle ||
      'Our customer concierge team is available to assist you with product details, order inquiries, and care recommendations.',
    buttonText: story?.ctaButtonText || 'Contact Concierge',
    buttonLink: story?.ctaButtonLink || '/contact',
  })

  return blocks
}

export type AboutMigrationPlan =
  | { action: 'skip'; reason: 'not-found' | 'layout-already-populated'; existingBlockCount?: number }
  | { action: 'migrate'; layout: PageBlockData[] }

/**
 * Pure idempotent planner for migrating the About page from legacy fields into `layout` blocks.
 * Never overwrites existing blocks in either published or draft versions.
 */
export function planAboutMigration(args: {
  publishedDoc?: Partial<PageDocument> | null
  draftDoc?: Partial<PageDocument> | null
}): AboutMigrationPlan {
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
    layout: buildAboutLayoutFromLegacy(doc, { forStorage: true }),
  }
}
