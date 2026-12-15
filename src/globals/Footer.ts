import type { GlobalConfig } from 'payload'
import { isAdminOrEditor } from '@/access/cms'
import { validateCmsUrl } from '@/lib/cms/validate-link'
import { revalidateLayoutGlobal } from '@/lib/cms/revalidate-layout'

export const Footer: GlobalConfig = {
  slug: 'footer',
  admin: {
    group: 'Navigation',
    description: 'Configure footer branding, links, trust badges, and policy navigation. Social links are shared from Store Settings → Contact & Social Details.',
  },
  access: {
    read: () => true,
    update: isAdminOrEditor,
  },
  hooks: {
    afterChange: [
      async () => {
        await revalidateLayoutGlobal('footer')
      },
    ],
  },
  fields: [
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      label: 'Footer Brand Logo (Light/White)',
    },
    {
      name: 'logoUrl',
      type: 'text',
      defaultValue: '/images/lovixa-logo-white.webp',
      label: 'Fallback Footer Logo URL',
      validate: (val: unknown) => validateCmsUrl(val),
    },
    {
      name: 'logoAlt',
      type: 'text',
      defaultValue: 'LOVIXA COSMETIC',
      label: 'Footer Logo Alt Text',
    },
    {
      name: 'tagline',
      type: 'text',
      defaultValue: 'Get exclusive offers and updates from Lovixa',
      label: 'Footer Brand Tagline',
    },
    {
      name: 'copyright',
      type: 'text',
      defaultValue: '© 2026 LOVIXA COSMETIC. All rights reserved.',
      label: 'Bottom Copyright Notice',
    },
    {
      name: 'usefulLinksHeading',
      type: 'text',
      defaultValue: 'Useful Links',
      label: 'Column 2 Heading',
    },
    {
      name: 'usefulLinks',
      type: 'array',
      label: 'Useful Links',
      fields: [
        { name: 'label', type: 'text', required: true },
        {
          name: 'link',
          type: 'text',
          required: true,
          validate: (val: unknown) => validateCmsUrl(val, { required: true }),
        },
      ],
    },
    {
      name: 'categoriesHeading',
      type: 'text',
      defaultValue: 'Top Categories',
      label: 'Column 3 Heading',
    },
    {
      name: 'featuredCategories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      label: 'Dynamic Category Relationships (Optional — falls back to manual Top Categories links when empty)',
    },
    {
      name: 'topCategories',
      type: 'array',
      label: 'Top Categories & Concern Links',
      fields: [
        { name: 'label', type: 'text', required: true },
        {
          name: 'link',
          type: 'text',
          required: true,
          validate: (val: unknown) => validateCmsUrl(val, { required: true }),
        },
      ],
    },
    {
      name: 'accountHeading',
      type: 'text',
      defaultValue: 'My Account',
      label: 'Column 4 Heading',
    },
    {
      name: 'accountLinks',
      type: 'array',
      label: 'My Account Column Links',
      fields: [
        { name: 'label', type: 'text', required: true },
        {
          name: 'action',
          type: 'select',
          required: true,
          defaultValue: 'route',
          options: [
            { label: 'Direct Route Link', value: 'route' },
            { label: 'Account Tab (Sign-in Guarded)', value: 'account' },
            { label: 'Orders Tab (Sign-in Guarded)', value: 'orders' },
            { label: 'Addresses Tab (Sign-in Guarded)', value: 'addresses' },
            { label: 'Open Slide-Out Cart Drawer', value: 'cart' },
          ],
        },
        {
          name: 'link',
          type: 'text',
          label: 'Route URL (for Direct Route Link)',
          validate: (val: unknown) => validateCmsUrl(val),
        },
      ],
    },
    {
      name: 'socialHeading',
      type: 'text',
      defaultValue: 'Follow Our Beauty Journey',
      label: 'Social Column Heading (Links managed in Store Settings → Social Links)',
    },
    {
      name: 'trustBadges',
      type: 'array',
      label: 'Footer Trust Badges',
      fields: [
        {
          name: 'iconType',
          type: 'select',
          required: true,
          defaultValue: 'shipping',
          options: [
            { label: 'Fast Delivery (Truck)', value: 'shipping' },
            { label: 'Easy Return (Rotate)', value: 'return' },
            { label: 'WhatsApp Verified (Shield Check)', value: 'whatsapp' },
          ],
        },
        { name: 'label', type: 'text', required: true },
      ],
    },
    {
      name: 'showPaymentBadges',
      type: 'checkbox',
      defaultValue: true,
      label: 'Show Bottom UPI / Bank Payment Badges',
    },
    {
      name: 'policyNavHeading',
      type: 'text',
      defaultValue: 'Explore Customer Policies & Guidance',
      label: 'Policy Navigation Heading (Subpages)',
    },
    {
      name: 'policyLinks',
      type: 'array',
      label: 'Policy Navigation Links (Used on Policy & FAQ Pages)',
      fields: [
        { name: 'label', type: 'text', required: true },
        {
          name: 'link',
          type: 'text',
          required: true,
          validate: (val: unknown) => validateCmsUrl(val, { required: true }),
        },
        {
          name: 'iconType',
          type: 'select',
          required: true,
          defaultValue: 'terms',
          options: [
            { label: 'Truck (Shipping)', value: 'shipping' },
            { label: 'Rotate (Return & Refund)', value: 'return' },
            { label: 'Document (Terms)', value: 'terms' },
            { label: 'Shield (Privacy)', value: 'privacy' },
            { label: 'Help Circle (FAQ)', value: 'faq' },
            { label: 'Mail (Contact)', value: 'contact' },
          ],
        },
      ],
    },
  ],
}
