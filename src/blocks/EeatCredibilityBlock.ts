import type { Block } from 'payload'
import { anchorIdField } from './_shared'

export const EeatCredibilityBlock: Block = {
  slug: 'eeatCredibility',
  interfaceName: 'EeatCredibilityBlock',
  labels: {
    singular: 'E-E-A-T & Provenance Block',
    plural: 'E-E-A-T & Provenance Blocks',
  },
  fields: [
    anchorIdField(),
    {
      name: 'eyebrow',
      type: 'text',
      localized: true,
      defaultValue: 'PROVENANCE & TRANSPARENCY',
      label: 'Eyebrow Label',
    },
    {
      name: 'heading',
      type: 'text',
      localized: true,
      required: true,
      defaultValue: 'Behind Every LOVIXA Bottle',
      label: 'Section Heading',
    },
    {
      name: 'founderNote',
      type: 'group',
      label: 'Founder / Formulator Note (Verified Real Bio Only)',
      admin: {
        description:
          'Leave blank or fill with verified founder/formulator details. TODO placeholders stay hidden until populated with real copy.',
      },
      fields: [
        { name: 'authorName', type: 'text', localized: true, label: 'Author / Founder Name' },
        { name: 'authorRole', type: 'text', localized: true, label: 'Role / Title' },
        { name: 'note', type: 'textarea', localized: true, label: 'First-Hand Formulation Note' },
        { name: 'photo', type: 'upload', relationTo: 'media', label: 'Verified Photo (Optional)' },
        { name: 'photoAlt', type: 'text', localized: true, label: 'Photo Alt Text' },
      ],
    },
    {
      name: 'sourcingSummary',
      type: 'textarea',
      localized: true,
      label: 'Ingredient Sourcing Transparency',
      admin: {
        description: 'Document verified botanical origins without invented claims.',
      },
    },
    {
      name: 'manufacturingOrigin',
      type: 'textarea',
      localized: true,
      label: 'Manufacturing & Dispatch Origin',
    },
    {
      name: 'customerOutcomes',
      type: 'array',
      label: 'Verified Customer Results (Only Add Consented Real Entries)',
      admin: {
        description: 'Leave empty until real, consented customer quotes/photos are supplied.',
      },
      fields: [
        { name: 'label', type: 'text', localized: true, required: true, label: 'Customer / Context Label' },
        { name: 'summary', type: 'textarea', localized: true, required: true, label: 'Consented Feedback' },
        { name: 'photo', type: 'upload', relationTo: 'media', label: 'Real Customer Photo (Optional)' },
        { name: 'photoAlt', type: 'text', localized: true, label: 'Photo Alt Text' },
      ],
    },
  ],
}
