import type { GlobalConfig } from 'payload'
import { globalTag } from '@/lib/cms/cache-tags'
import { validateCmsUrl } from '@/lib/cms/validate-link'

export const Homepage: GlobalConfig = {
  slug: 'homepage',
  admin: {
    group: 'Website Content',
  },
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user && user.role !== 'customer'),
  },
  hooks: {
    afterChange: [
      async ({ doc }) => {
        try {
          const { clearStorefrontCache } = await import('@/lib/cms/products')
          clearStorefrontCache()
        } catch {}
        try {
          const { revalidatePath, revalidateTag } = await import('next/cache')
          revalidatePath('/')
          revalidatePath('/sitemap.xml')
          revalidatePath('/llms.txt')
          revalidateTag('homepage')
          revalidateTag(globalTag('homepage'))
          revalidateTag('cms-storefront')
        } catch {}
        return doc
      },
    ],
  },
  fields: [
    // 1. HERO CAROUSEL
    {
      name: 'heroSlides',
      type: 'array',
      label: 'Homepage Hero Carousel Slides',
      admin: {
        description: 'Manage slides for the main homepage hero banner',
      },
      fields: [
        { name: 'badge', type: 'text', label: 'Top Pill Badge', defaultValue: 'BOTANICAL-RICH HAIR CARE' },
        {
          name: 'heading',
          type: 'text',
          required: true,
          label: 'Main Headline (Slide 1 renders as Page H1)',
          defaultValue: 'Ayurvedic Hair Wellness',
          admin: {
            description: 'Slide 1 Main Headline + Highlight form the homepage <h1>. Edit separately from SEO Settings Site Title (<title>).',
          },
        },
        {
          name: 'highlightHeading',
          type: 'text',
          label: 'Highlight Headline Text',
          defaultValue: 'Crafted for Daily Scalp Care',
        },
        { name: 'subheading', type: 'textarea', label: 'Subtitle / Description', defaultValue: 'Thoughtfully crafted with time-tested botanical oils and clarifying plant extracts for soft, resilient, naturally radiant hair.' },
        { name: 'ctaText', type: 'text', label: 'Primary CTA Button Text', defaultValue: 'EXPLORE OUR RITUALS' },
        {
          name: 'ctaLink',
          type: 'text',
          label: 'Primary CTA URL',
          defaultValue: '/products',
          validate: (val: unknown) => validateCmsUrl(val),
        },
        { name: 'secondaryCtaText', type: 'text', label: 'Secondary CTA Button Text', defaultValue: 'OUR BOTANICAL PHILOSOPHY' },
        {
          name: 'secondaryCtaLink',
          type: 'text',
          label: 'Secondary CTA URL',
          defaultValue: '/about',
          validate: (val: unknown) => validateCmsUrl(val),
        },
        { name: 'image', type: 'upload', relationTo: 'media', label: 'Slide Image (Upload)' },
        {
          name: 'imageUrl',
          type: 'text',
          label: 'Fallback Image Path (e.g. /images/lovixa-hero-banner-products.jpg)',
          validate: (val: unknown) => validateCmsUrl(val),
        },
      ],
    },

    // 1B. HERO TRUST PILLARS BAR
    {
      name: 'heroTrustPillars',
      type: 'array',
      label: 'Hero Trust Pillars Bar',
      admin: {
        description: '5 proof badges displayed directly beneath the hero banner.',
      },
      fields: [
        {
          name: 'iconType',
          type: 'select',
          label: 'Icon',
          defaultValue: 'leaf',
          options: [
            { label: 'Botanical Leaf', value: 'leaf' },
            { label: 'Shield Check', value: 'shield' },
            { label: 'Droplets', value: 'droplets' },
            { label: 'Delivery Truck', value: 'truck' },
            { label: 'Rotate / Support', value: 'rotate' },
            { label: 'Sparkles', value: 'sparkles' },
          ],
        },
        { name: 'title', type: 'text', required: true, label: 'Pillar Title' },
        { name: 'desc', type: 'text', required: true, label: 'Pillar Subtext' },
      ],
    },

    // 1C. QUICK SUMMARY ANSWER & E-E-A-T PROVENANCE (AEO / GEO)
    {
      name: 'quickSummary',
      type: 'group',
      label: 'Quick Summary Answer (Shown Below Hero — AEO/GEO)',
      fields: [
        { name: 'enabled', type: 'checkbox', label: 'Show Quick Summary Section', defaultValue: true },
        { name: 'eyebrow', type: 'text', label: 'Eyebrow Label', defaultValue: 'IN SHORT' },
        { name: 'heading', type: 'text', label: 'Question / Heading', defaultValue: 'What Does LOVIXA COSMETIC Offer?' },
        {
          name: 'summaryText',
          type: 'textarea',
          label: 'Direct Answer (40–60 words)',
          defaultValue:
            'LOVIXA COSMETIC crafts botanical-rich hair care essentials in Surat, Gujarat for everyday untreated hair and scalp routines. Our core catalog includes the 200ml Rosemary & Methi Dana Shampoo, 100ml cold-pressed 14-herb Rosemary Hair Oil, and the 2-step Hair Care Duo — made without harsh sulfates, parabens, or silicones with pan-India delivery.',
        },
      ],
    },
    {
      name: 'eeatSection',
      type: 'group',
      label: 'E-E-A-T & Brand Provenance (Real Verified Details Only)',
      admin: {
        description: 'Fill ONLY verified founder notes, sourcing, manufacturing, or consented customer photos. Fields marked TODO stay hidden on storefront until populated.',
      },
      fields: [
        { name: 'heading', type: 'text', label: 'Section Heading', defaultValue: 'Origin, Formulation & Transparency' },
        { name: 'founderName', type: 'text', label: 'Founder / Formulator Name (Optional)' },
        { name: 'founderRole', type: 'text', label: 'Role / Title (Optional)' },
        { name: 'founderNote', type: 'textarea', label: 'First-Hand Founder / Formulator Note (TODO: Supply Real Note)' },
        {
          name: 'sourcingNote',
          type: 'textarea',
          label: 'Ingredient Sourcing Note',
          defaultValue:
            'Small-batch botanical hair care prepared with Rosemary, Methi Dana (fenugreek), Bhringraj, and Amla extracts — free from SLS/SLES sulfates, parabens, and mineral oils.',
        },
        {
          name: 'manufacturingNote',
          type: 'textarea',
          label: 'Manufacturing & Dispatch Origin',
          defaultValue: 'Dispatched from LOVIXA COSMETIC in Punagam, Varachha, Surat, Gujarat (395011) across serviceable Indian pin codes.',
        },
      ],
    },

    // 2. FEATURED PRODUCTS & COLLECTION HEADER
    {
      name: 'collectionSection',
      type: 'group',
      label: 'Collection Section Heading (Top Hair Care Picks)',
      fields: [
        { name: 'eyebrow', type: 'text', label: 'Eyebrow Tag', defaultValue: 'CURATED BOTANICAL COLLECTION' },
        { name: 'heading', type: 'text', label: 'Section Title', defaultValue: 'Signature Botanical Formulations' },
        {
          name: 'subtitle',
          type: 'textarea',
          label: 'Section Subtitle',
          defaultValue: 'Handcrafted Ayurvedic hair care rituals formulated for everyday scalp health and radiant hair',
        },
      ],
    },
    {
      name: 'featuredProducts',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
      label: 'Featured Products in "Top Hair Care Picks"',
      admin: {
        description: 'If populated, these products display in the homepage collection grid (falls back to latest published products when empty).',
      },
    },

    // 3. WHY LOVIXA
    {
      name: 'whyChooseUs',
      type: 'group',
      label: 'Why LOVIXA? Section',
      fields: [
        { name: 'heading', type: 'text', label: 'Heading', defaultValue: 'Why LOVIXA?' },
        { name: 'subtitle', type: 'text', label: 'Subtitle', defaultValue: 'Thoughtfully crafted Ayurvedic hair essentials made with botanical integrity' },
        {
          name: 'pillars',
          type: 'array',
          label: 'Value Pillars (Cards)',
          fields: [
            {
              name: 'iconType',
              type: 'select',
              options: [
                { label: 'Clean (Leaf)', value: 'clean' },
                { label: 'Conscious (Spark/Bulb)', value: 'conscious' },
                { label: 'Effective (Heart/People)', value: 'effective' },
              ],
              defaultValue: 'clean',
            },
            { name: 'title', type: 'text', required: true, label: 'Pillar Title (e.g. CLEAN)' },
            { name: 'desc', type: 'textarea', required: true, label: 'Description' },
          ],
        },
      ],
    },

    // 4. SOLVE YOUR CONCERN
    {
      name: 'concernsSection',
      type: 'group',
      label: 'Solve Your Concern Section',
      fields: [
        { name: 'eyebrow', type: 'text', label: 'Eyebrow Tag', defaultValue: 'SHOP BY CONCERN' },
        { name: 'heading', type: 'text', label: 'Section Title', defaultValue: 'Solve Your Concern' },
        { name: 'subtitle', type: 'text', label: 'Subtitle', defaultValue: 'Tap one to explore the targeted 2-step Ayurvedic routine' },
        {
          name: 'concerns',
          type: 'array',
          label: 'Hair Concern Cards & Routines',
          fields: [
            { name: 'concernId', type: 'text', label: 'Unique ID (e.g. hair-fall)', required: true },
            { name: 'title', type: 'text', label: 'Concern Title (e.g. Hair Fall & Breakage)', required: true },
            { name: 'subtitle', type: 'text', label: 'Sub-badge (e.g. 2 products • Full Duo Routine)' },
            { name: 'image', type: 'upload', relationTo: 'media', label: 'Concern Image (Upload)' },
            {
              name: 'imageUrl',
              type: 'text',
              label: 'Fallback Image Path (e.g. /images/concern-hairfall.jpg)',
              validate: (val: unknown) => validateCmsUrl(val),
            },
            { name: 'routineTitle', type: 'text', label: 'Routine Modal Title' },
            { name: 'routineDesc', type: 'textarea', label: 'Routine Modal Description' },
            {
              name: 'steps',
              type: 'array',
              label: 'Routine Steps',
              fields: [
                { name: 'stepText', type: 'text', required: true, label: 'Step Instruction' },
              ],
            },
            { name: 'productTitle', type: 'text', label: 'Recommended Product Title' },
            { name: 'productImage', type: 'upload', relationTo: 'media', label: 'Recommended Product Image' },
            {
              name: 'productImageUrl',
              type: 'text',
              label: 'Recommended Product Image Path',
              validate: (val: unknown) => validateCmsUrl(val),
            },
            { name: 'price', type: 'number', label: 'Price' },
            { name: 'compareAtPrice', type: 'number', label: 'Compare at Price' },
            { name: 'slug', type: 'text', label: 'Product Slug' },
            { name: 'productId', type: 'text', label: 'Product ID' },
          ],
        },
      ],
    },

    // 5. SIGNATURE COMBO BUNDLE DEAL
    {
      name: 'promoBanner',
      type: 'group',
      label: 'Signature Combo Bundle Deal Banner (The Complete Hair Care Duo)',
      fields: [
        { name: 'sectionTitle', type: 'text', label: 'Section Heading', defaultValue: 'The Complete Hair Care Duo' },
        { name: 'sectionSubtitle', type: 'text', label: 'Section Subtitle', defaultValue: 'Pair our Botanical Shampoo & Nourishing Hair Oil for clarifying scalp freshness and all-day frizz control' },
        { name: 'badge', type: 'text', label: 'Badge', defaultValue: 'SAVE 15% COMBO DEAL' },
        { name: 'ritualTitle', type: 'text', label: 'Ritual Step Tag', defaultValue: '2-STEP DAILY RITUAL' },
        { name: 'productTitle', type: 'text', label: 'Product Bundle Title', defaultValue: 'Botanical Shampoo (500ml) + Hair Oil (50ml)' },
        { name: 'description', type: 'textarea', label: 'Description', defaultValue: 'The ultimate Ayurvedic hair ritual. Deeply purifies scalp pores with gentle plant surfactants while locking in root nutrients for lasting softness and hair fall resistance.' },
        {
          name: 'features',
          type: 'array',
          label: 'Bullet Points',
          fields: [
            { name: 'text', type: 'text', required: true, label: 'Feature Point' },
          ],
        },
        { name: 'offerPrice', type: 'number', label: 'Offer Price', defaultValue: 46.0 },
        { name: 'comparePrice', type: 'number', label: 'Original Price', defaultValue: 52.0 },
        { name: 'discountTag', type: 'text', label: 'Discount Tag', defaultValue: 'Save 15%' },
        { name: 'ctaText', type: 'text', label: 'Button CTA Text', defaultValue: 'ADD COMPLETE DUO TO BAG' },
        {
          name: 'ctaLink',
          type: 'text',
          label: 'Button URL',
          defaultValue: '/products/lovixa-hair-care-duo',
          validate: (val: unknown) => validateCmsUrl(val),
        },
        { name: 'image', type: 'upload', relationTo: 'media', label: 'Bundle Image (Upload)' },
        {
          name: 'imageUrl',
          type: 'text',
          label: 'Fallback Image Path (e.g. /images/lovixa-duo.jpg)',
          validate: (val: unknown) => validateCmsUrl(val),
        },
        { name: 'shippingText', type: 'text', label: 'Shipping Note', defaultValue: 'Pan-India Express Dispatch' },
        { name: 'freeShippingText', type: 'text', label: 'Free Shipping Note', defaultValue: 'Pan-India Express Dispatch' },
        { name: 'trustText', type: 'text', label: 'Trust Note', defaultValue: '100% Authentic Ayurvedic' },
      ],
    },

    // 6. REAL EXPERIENCE VIDEO REELS
    {
      name: 'realExperience',
      type: 'group',
      label: 'Real Experience Customer Reels',
      fields: [
        { name: 'heading', type: 'text', label: 'Section Heading', defaultValue: 'Real Experience' },
        { name: 'subtitle', type: 'text', label: 'Section Subtitle', defaultValue: 'Real customers sharing their unfiltered Ayurvedic hair transformations' },
        { name: 'viewAllText', type: 'text', label: 'Bottom Button Label', defaultValue: 'VIEW ALL' },
        {
          name: 'viewAllLink',
          type: 'text',
          label: 'Bottom Button URL',
          defaultValue: '/products',
          validate: (val: unknown) => validateCmsUrl(val),
        },
        {
          name: 'reels',
          type: 'array',
          label: 'Customer Video Cards',
          fields: [
            { name: 'title', type: 'text', label: 'Reel Title', required: true },
            { name: 'customerName', type: 'text', label: 'Customer Name & City', required: true },
            { name: 'views', type: 'text', label: 'View Count (e.g. 2.5k)', defaultValue: '2.5k' },
            {
              name: 'reelUrl',
              type: 'text',
              label: 'External Reel / Instagram Link (Optional)',
              validate: (val: unknown) => validateCmsUrl(val),
            },
            { name: 'thumbnail', type: 'upload', relationTo: 'media', label: 'Thumbnail Image (Upload)' },
            {
              name: 'thumbnailUrl',
              type: 'text',
              label: 'Fallback Thumbnail Path',
              validate: (val: unknown) => validateCmsUrl(val),
            },
            { name: 'productTitle', type: 'text', label: 'Featured Product Title', required: true },
            { name: 'productImage', type: 'upload', relationTo: 'media', label: 'Product Image (Upload)' },
            {
              name: 'productImageUrl',
              type: 'text',
              label: 'Fallback Product Image Path',
              validate: (val: unknown) => validateCmsUrl(val),
            },
            { name: 'productSlug', type: 'text', label: 'Product Slug', required: true },
            { name: 'price', type: 'number', label: 'Price', required: true },
            { name: 'compareAtPrice', type: 'number', label: 'Compare at Price' },
            { name: 'discount', type: 'text', label: 'Discount Tag (e.g. 15% OFF)', defaultValue: '15% OFF' },
          ],
        },
      ],
    },

    // 7. BEYOND ONE KIND OF CARE (CATEGORY PEDESTALS)
    {
      name: 'categoryPedestals',
      type: 'group',
      label: 'Beyond One Kind Of Care (Category Pedestals)',
      fields: [
        { name: 'heading', type: 'text', label: 'Section Heading', defaultValue: 'Beyond One Kind Of Care' },
        { name: 'subtitle', type: 'text', label: 'Section Subtitle', defaultValue: 'Handpicked solutions for every hair type and daily care ritual' },
        {
          name: 'cards',
          type: 'array',
          label: 'Category Pedestal Cards',
          fields: [
            { name: 'tag', type: 'text', label: 'Top Tag', defaultValue: 'BEYOND ONE OPTION!' },
            { name: 'title', type: 'text', label: 'Title (e.g. HAIR CARE)', required: true },
            { name: 'subtitle', type: 'text', label: 'Subtitle', required: true },
            { name: 'image', type: 'upload', relationTo: 'media', label: 'Card Image (Upload)' },
            {
              name: 'imageUrl',
              type: 'text',
              label: 'Fallback Image Path',
              validate: (val: unknown) => validateCmsUrl(val),
            },
            {
              name: 'href',
              type: 'text',
              label: 'Link URL (e.g. /products)',
              required: true,
              validate: (val: unknown) => validateCmsUrl(val, { required: true }),
            },
          ],
        },
      ],
    },

    // 8. THE LOVIXA PHILOSOPHY & TRUST BADGES
    {
      name: 'brandStory',
      type: 'group',
      label: 'The LOVIXA Philosophy & Trust Seals',
      fields: [
        { name: 'heading', type: 'text', label: 'Section Heading', defaultValue: 'The LOVIXA Philosophy' },
        { name: 'storyText', type: 'textarea', label: 'Editorial Story Text', defaultValue: 'At LOVIXA, we believe hair care goes beyond surface shine and deserves steady, gentle daily care. We bring botanical-rich solutions crafted to keep your scalp comfortable and strands manageable without harsh sulfates or parabens.' },
        {
          name: 'seals',
          type: 'array',
          label: 'Trust Seals (4 Circular Badges)',
          fields: [
            {
              name: 'iconType',
              type: 'select',
              options: [
                { label: 'Leaf (Botanical-Rich)', value: 'leaf' },
                { label: 'Award (Quality Care)', value: 'award' },
                { label: 'Shield (Gentle Scalp)', value: 'shield' },
                { label: 'Heart (Cruelty-Free)', value: 'heart' },
              ],
              defaultValue: 'leaf',
            },
            { name: 'title', type: 'text', label: 'Badge Title', required: true },
            { name: 'subtitle', type: 'text', label: 'Badge Sub-label', required: true },
            { name: 'desc', type: 'textarea', label: 'Short Description', required: true },
          ],
        },
      ],
    },

    // 9. FAQS
    {
      name: 'faqs',
      type: 'group',
      label: 'Customer FAQs Section',
      fields: [
        { name: 'heading', type: 'text', label: 'Heading', defaultValue: 'Frequently Asked Questions' },
        { name: 'subtitle', type: 'text', label: 'Subtitle', defaultValue: 'Everything you need to know about our ingredients, rituals & shipping' },
        {
          name: 'items',
          type: 'array',
          label: 'FAQ Accordion Items',
          fields: [
            { name: 'question', type: 'text', required: true, label: 'Question' },
            { name: 'answer', type: 'textarea', required: true, label: 'Answer' },
          ],
        },
      ],
    },

    // 10. COMMUNITY & VIP CLUB
    {
      name: 'community',
      type: 'group',
      label: 'Community & VIP Club Section',
      fields: [
        { name: 'heading', type: 'text', label: 'Instagram Section Heading', defaultValue: 'Follow @lovixa_cosmetic' },
        { name: 'subtitle', type: 'text', label: 'Instagram Subtitle', defaultValue: 'Tag us in your daily hair rituals for a chance to be featured on our official feed' },
        {
          name: 'instagramProfileUrl',
          type: 'text',
          label: 'Instagram Profile URL',
          defaultValue: 'https://www.instagram.com/lovixa_cosmetic',
          validate: (val: unknown) => validateCmsUrl(val),
        },
        { name: 'vipBadge', type: 'text', label: 'VIP Club Badge', defaultValue: 'LOVIXA VIP RITUAL CLUB' },
        { name: 'vipTitle', type: 'text', label: 'VIP Club Title', defaultValue: 'Get 15% Off Your First Order' },
        { name: 'vipSubtitle', type: 'textarea', label: 'VIP Club Subtitle', defaultValue: 'Sign up for Ayurvedic hair guides, new botanical launches, and get an instant voucher code: LOVIXA15.' },
        { name: 'vipCode', type: 'text', label: 'Voucher Code', defaultValue: 'LOVIXA15' },
        {
          name: 'galleryImages',
          type: 'array',
          label: 'Instagram Lookbook Images',
          fields: [
            { name: 'image', type: 'upload', relationTo: 'media', label: 'Image (Upload)' },
            {
              name: 'imageUrl',
              type: 'text',
              label: 'Fallback Image Path',
              validate: (val: unknown) => validateCmsUrl(val),
            },
            { name: 'caption', type: 'text', label: 'Caption' },
            {
              name: 'postUrl',
              type: 'text',
              label: 'Instagram Post URL (Optional)',
              validate: (val: unknown) => validateCmsUrl(val),
            },
          ],
        },
      ],
    },
  ],
}
