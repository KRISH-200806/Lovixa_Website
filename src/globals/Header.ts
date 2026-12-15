import type { GlobalConfig } from 'payload'
import { isAdminOrEditor } from '@/access/cms'
import { validateCmsUrl } from '@/lib/cms/validate-link'
import { revalidateLayoutGlobal } from '@/lib/cms/revalidate-layout'

export const Header: GlobalConfig = {
  slug: 'header',
  admin: {
    group: 'Navigation',
  },
  access: {
    read: () => true,
    update: isAdminOrEditor,
  },
  hooks: {
    afterChange: [
      async () => {
        await revalidateLayoutGlobal('header')
      },
    ],
  },
  fields: [
    {
      name: 'announcement',
      type: 'group',
      admin: {
        description: 'Legacy quick announcement field (top bar is managed under Website Content → Announcement Bar).',
      },
      fields: [
        { name: 'enabled', type: 'checkbox', defaultValue: true },
        { name: 'text', type: 'text', defaultValue: '100% Authentic Ayurvedic Botanical Hair Care | Pan-India Delivery' },
        {
          name: 'link',
          type: 'text',
          defaultValue: '/products',
          validate: (val: unknown) => validateCmsUrl(val),
        },
      ],
    },
    {
      name: 'navItems',
      type: 'array',
      label: 'Navigation Links',
      fields: [
        { name: 'label', type: 'text', required: true, label: 'Desktop Label' },
        {
          name: 'mobileLabel',
          type: 'text',
          label: 'Mobile Drawer Label (Optional override, e.g. Journal & Guides)',
        },
        {
          name: 'link',
          type: 'text',
          required: true,
          label: 'URL (/internal or https://external)',
          validate: (val: unknown) => validateCmsUrl(val, { required: true }),
        },
        { name: 'badge', type: 'text', label: 'Optional Pill Badge' },
        { name: 'showOnDesktop', type: 'checkbox', defaultValue: true, label: 'Show in Desktop Navbar' },
        { name: 'showOnMobile', type: 'checkbox', defaultValue: true, label: 'Show in Mobile Drawer' },
        { name: 'highlight', type: 'checkbox', defaultValue: false, label: 'Accent Highlight Style (e.g. Contact)' },
        {
          name: 'children',
          type: 'array',
          label: 'Optional Dropdown Sub-Links',
          fields: [
            { name: 'label', type: 'text', required: true },
            {
              name: 'link',
              type: 'text',
              required: true,
              validate: (val: unknown) => validateCmsUrl(val, { required: true }),
            },
            { name: 'badge', type: 'text' },
          ],
        },
      ],
    },
    {
      name: 'ctaButton',
      type: 'group',
      label: 'Optional Header CTA Button',
      fields: [
        { name: 'enabled', type: 'checkbox', defaultValue: false, label: 'Show Optional Header CTA Pill' },
        { name: 'label', type: 'text', label: 'Button Label' },
        {
          name: 'link',
          type: 'text',
          label: 'Button Link (/internal or https://external)',
          validate: (val: unknown) => validateCmsUrl(val),
        },
      ],
    },
    {
      name: 'searchSettings',
      type: 'group',
      label: 'Live Search Drawer Configuration',
      fields: [
        {
          name: 'searchPlaceholder',
          type: 'text',
          defaultValue: 'Search botanical shampoo, hair oil, hair ritual...',
          label: 'Search Input Placeholder',
        },
        {
          name: 'quickSearchChips',
          type: 'array',
          label: 'Quick Search Suggestion Chips',
          fields: [{ name: 'label', type: 'text', required: true }],
        },
        {
          name: 'featuredSearchProducts',
          type: 'relationship',
          relationTo: 'products',
          hasMany: true,
          label: 'Featured Products in Search Drawer (defaults to live catalog when empty)',
        },
      ],
    },
  ],
}
