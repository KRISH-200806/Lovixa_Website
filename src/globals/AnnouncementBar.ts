import type { GlobalConfig } from 'payload'
import { isAdminOrEditor } from '@/access/cms'
import { validateCmsUrl } from '@/lib/cms/validate-link'
import { revalidateLayoutGlobal } from '@/lib/cms/revalidate-layout'

export const AnnouncementBar: GlobalConfig = {
  slug: 'announcement-bar',
  admin: {
    group: 'Website Content',
  },
  access: {
    read: () => true,
    update: isAdminOrEditor,
  },
  hooks: {
    afterChange: [
      async () => {
        await revalidateLayoutGlobal('announcement-bar')
      },
    ],
  },
  fields: [
    {
      name: 'enabled',
      type: 'checkbox',
      label: 'Enable Top Announcement Bar',
      defaultValue: true,
    },
    {
      name: 'messages',
      type: 'array',
      label: 'Ticker / Announcement Messages',
      fields: [
        {
          name: 'iconType',
          type: 'select',
          label: 'Icon',
          defaultValue: 'sparkles',
          options: [
            { label: 'Tag / Offer', value: 'tag' },
            { label: 'Truck / Delivery', value: 'truck' },
            { label: 'Sparkles / Botanical', value: 'sparkles' },
            { label: 'Shield / Verified', value: 'shield' },
          ],
        },
        { name: 'text', type: 'text', required: true, label: 'Message Text' },
        { name: 'highlight', type: 'text', label: 'Bold Highlight (Optional)' },
        {
          name: 'link',
          type: 'text',
          label: 'Click Link (/internal or https://external)',
          validate: (val: unknown) => validateCmsUrl(val),
        },
      ],
    },
    {
      name: 'backgroundColor',
      type: 'text',
      label: 'Background Hex Color',
      defaultValue: '#6B2D5C',
    },
    {
      name: 'textColor',
      type: 'text',
      label: 'Text Hex Color',
      defaultValue: '#FFFFFF',
    },
    {
      name: 'borderColor',
      type: 'text',
      label: 'Bottom Border Hex Color',
      defaultValue: '#562349',
    },
  ],
}
