import type { Block } from 'payload'
import { anchorIdField } from './_shared'

export const QuickSummaryBlock: Block = {
  slug: 'quickSummary',
  interfaceName: 'QuickSummaryBlock',
  labels: {
    singular: 'Quick Summary Answer',
    plural: 'Quick Summary Answers',
  },
  fields: [
    anchorIdField(),
    {
      name: 'eyebrow',
      type: 'text',
      localized: true,
      defaultValue: 'QUICK SUMMARY',
      label: 'Eyebrow Label',
    },
    {
      name: 'heading',
      type: 'text',
      localized: true,
      required: true,
      defaultValue: 'In Short',
      label: 'Summary Heading',
    },
    {
      name: 'summaryText',
      type: 'textarea',
      localized: true,
      required: true,
      label: 'Direct Answer (40–60 words)',
      admin: {
        description: 'Concise 40–60 word direct summary rendered immediately below the hero for AEO/GEO.',
      },
    },
    {
      name: 'highlights',
      type: 'array',
      label: 'Key Takeaways (Optional Pills)',
      fields: [
        {
          name: 'text',
          type: 'text',
          localized: true,
          required: true,
          label: 'Takeaway Text',
        },
      ],
    },
  ],
}
