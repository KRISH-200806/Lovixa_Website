import type { Block } from 'payload'
import { anchorIdField, ROW_LABEL_COMPONENT } from './_shared'

export const PolicySectionsBlock: Block = {
  slug: 'policySections',
  interfaceName: 'PolicySectionsBlockType',
  labels: {
    singular: 'Policy Sections',
    plural: 'Policy Section Lists',
  },
  admin: {
    components: {
      Label: ROW_LABEL_COMPONENT,
    },
  },
  fields: [
    anchorIdField(),
    {
      name: 'variant',
      type: 'select',
      label: 'Section Layout Style',
      defaultValue: 'clean',
      options: [
        { label: 'Policy Clean Typography (Standard Policy Pages)', value: 'clean' },
        { label: 'White Section Cards', value: 'cards' },
        { label: 'Accent Left-Border List', value: 'accent' },
      ],
    },
    {
      name: 'heading',
      type: 'text',
      localized: true,
      label: 'Optional Block Heading',
      admin: {
        placeholder: 'e.g. Policy Terms & Clauses',
      },
    },
    {
      name: 'lastUpdated',
      type: 'text',
      localized: true,
      label: 'Last Updated Note (Optional)',
      admin: {
        placeholder: 'e.g. October 2026 • LOVIXA COSMETIC',
      },
    },
    {
      name: 'sections',
      type: 'array',
      required: true,
      minRows: 1,
      label: 'Policy Clauses / Sections',
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: ROW_LABEL_COMPONENT,
        },
      },
      fields: [
        {
          name: 'heading',
          type: 'text',
          required: true,
          localized: true,
          label: 'Section Heading',
          admin: {
            placeholder: 'e.g. 1. Acceptance of Terms',
          },
        },
        {
          name: 'content',
          type: 'textarea',
          required: true,
          localized: true,
          label: 'Section Body Text',
          admin: {
            placeholder: 'Write policy text or bullet points...',
          },
        },
      ],
    },
    {
      name: 'showPolicyNavigation',
      type: 'checkbox',
      label: 'Show Policy Cross-Links Footer',
      defaultValue: false,
    },
  ],
}
