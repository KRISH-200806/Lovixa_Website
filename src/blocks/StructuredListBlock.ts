import type { Block } from 'payload'
import { anchorIdField } from './_shared'

export const StructuredListBlock: Block = {
  slug: 'structuredList',
  interfaceName: 'StructuredListBlock',
  labels: {
    singular: 'Structured List / Steps / Checklist',
    plural: 'Structured Lists / Steps / Checklists',
  },
  fields: [
    anchorIdField(),
    {
      name: 'listType',
      type: 'select',
      required: true,
      defaultValue: 'bullets',
      label: 'List Format',
      options: [
        { label: 'Bullet List', value: 'bullets' },
        { label: 'Numbered Steps', value: 'steps' },
        { label: 'Checklist', value: 'checklist' },
      ],
    },
    {
      name: 'emitHowToSchema',
      type: 'checkbox',
      defaultValue: false,
      label: 'Emit HowTo JSON-LD Schema',
      admin: {
        description:
          'Enable ONLY when List Format is "Numbered Steps" and items represent genuine step-by-step instructions (minimum 2 steps).',
      },
    },
    {
      name: 'eyebrow',
      type: 'text',
      localized: true,
      label: 'Eyebrow Label',
    },
    {
      name: 'heading',
      type: 'text',
      localized: true,
      required: true,
      label: 'Section Heading',
    },
    {
      name: 'intro',
      type: 'textarea',
      localized: true,
      label: 'Intro Text (Optional)',
    },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      required: true,
      label: 'List Items',
      fields: [
        {
          name: 'title',
          type: 'text',
          localized: true,
          required: true,
          label: 'Item Title / Step Name',
        },
        {
          name: 'description',
          type: 'textarea',
          localized: true,
          label: 'Item Details / Step Instruction',
        },
      ],
    },
  ],
}
