import type { GlobalConfig } from 'payload'
import {
  validateSeoDescriptionLength,
  validateSeoTitleLength,
} from '@/lib/seo/validation'

export const SEOSettings: GlobalConfig = {
  slug: 'seo-settings',
  admin: {
    group: 'Settings',
  },
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user && user.role === 'admin'),
  },
  hooks: {
    afterChange: [
      async () => {
        try {
          const { clearStorefrontCache } = await import('@/lib/cms/products')
          clearStorefrontCache()
        } catch {}
        try {
          const { revalidatePath, revalidateTag } = await import('next/cache')
          revalidateTag('cms-storefront')
          revalidatePath('/', 'layout')
          revalidatePath('/sitemap.xml')
          revalidatePath('/llms.txt')
        } catch {}
      },
    ],
  },
  fields: [
    {
      name: 'siteTitle',
      type: 'text',
      required: true,
      defaultValue: 'LOVIXA COSMETIC | Botanical Shampoo & Hair Oil',
      label: 'Default Site Title (<= 60 chars)',
      validate: (val: unknown) => validateSeoTitleLength(val),
      admin: {
        description:
          'Rendered as homepage <title>. Keep <= 60 characters and distinct from the homepage H1 heading.',
      },
    },
    {
      name: 'titleSeparator',
      type: 'text',
      defaultValue: '|',
      label: 'Title Separator Symbol',
    },
    {
      name: 'defaultMetaDescription',
      type: 'textarea',
      required: true,
      defaultValue: 'Shop LOVIXA botanical hair care essentials online in India — Rosemary & Methi Dana Shampoo (200ml), nourishing Hair Oil (100ml), and Hair Care Duo.',
      label: 'Default Meta Description (<= 155 chars)',
      validate: (val: unknown) => validateSeoDescriptionLength(val),
      admin: {
        description: 'Recommended length: 120–155 characters.',
      },
    },
    {
      name: 'keywords',
      type: 'textarea',
      label: 'Core Focus Keywords (Comma separated)',
      defaultValue: 'LOVIXA, LOVIXA cosmetic, botanical shampoo, nourishing hair oil, rosemary hair care, ayurvedic hair oil, sulfate free clarifying shampoo, anti-frizz hair ritual',
      admin: {
        description: 'Target SEO keywords for the Indian & international cosmetics audience',
      },
    },
    {
      name: 'canonicalBaseUrl',
      type: 'text',
      defaultValue: 'https://www.lovixacosmetic.com',
      label: 'Production Canonical Base URL',
    },
    {
      name: 'ogImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Default Open Graph Social Share Image',
    },
    {
      name: 'googleVerification',
      type: 'text',
      label: 'Google Search Console Verification Token',
    },
    {
      name: 'bingVerification',
      type: 'text',
      label: 'Bing Webmaster Tools Verification Token',
    },
    {
      name: 'googleAnalyticsId',
      type: 'text',
      label: 'Google Analytics 4 Measurement ID (e.g. G-XXXXXXXXXX)',
      admin: {
        description: 'Enables automatic GA4 pageview tracking when set.',
      },
    },
    {
      name: 'googleTagManagerId',
      type: 'text',
      label: 'Google Tag Manager Container ID (e.g. GTM-XXXXXXX)',
    },
    {
      name: 'metaPixelId',
      type: 'text',
      label: 'Meta / Facebook Pixel ID (e.g. 123456789012345)',
      admin: {
        description: 'Enables Meta Pixel conversion tracking when set.',
      },
    },
    {
      name: 'organization',
      type: 'group',
      label: 'Organization JSON-LD Structured Data Schema',
      fields: [
        { name: 'name', type: 'text', defaultValue: 'LOVIXA COSMETIC' },
        { name: 'legalName', type: 'text', defaultValue: 'LOVIXA COSMETIC' },
        { name: 'contactEmail', type: 'text', defaultValue: 'lovixacosmetic@gmail.com' },
        { name: 'contactPhone', type: 'text', defaultValue: '+91 97124 60509' },
        { name: 'streetAddress', type: 'text', defaultValue: 'Yogi Chowk Rd, Jai Bhawani Society, Punagam, Varachha' },
        { name: 'addressLocality', type: 'text', defaultValue: 'Surat' },
        { name: 'addressRegion', type: 'text', defaultValue: 'Gujarat' },
        { name: 'postalCode', type: 'text', defaultValue: '395011' },
        { name: 'addressCountry', type: 'text', defaultValue: 'IN' },
        { name: 'instagramUrl', type: 'text', defaultValue: 'https://www.instagram.com/lovixa_cosmetic' },
        { name: 'facebookUrl', type: 'text', defaultValue: 'https://www.facebook.com/p/Lovixa-Harbel-Care-61574511437687/' },
        {
          name: 'isPhysicalStore',
          type: 'checkbox',
          defaultValue: false,
          label: 'Physical Retail Studio Open to Walk-In Customers',
          admin: {
            description:
              'Keep unchecked if Surat address is registered office/fulfillment only. Check ONLY when verified walk-in store hours are provided (emits LocalBusiness schema).',
          },
        },
        {
          name: 'openingHours',
          type: 'text',
          label: 'Store Opening Hours (e.g. Mo-Sa 10:00-18:00)',
          admin: {
            description: 'Used in LocalBusiness schema only when Physical Retail Studio is enabled.',
          },
        },
      ],
    },
  ],
}
