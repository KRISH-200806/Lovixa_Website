import type { Block } from 'payload'
import { anchorIdField, cmsLinkField, ROW_LABEL_COMPONENT } from './_shared'

export const FeatureGridBlock: Block = {
  slug: 'featureGrid',
  interfaceName: 'FeatureGridBlockType',
  labels: {
    singular: 'Feature / Pillar Grid',
    plural: 'Feature / Pillar Grids',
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
      label: 'Grid Variant',
      defaultValue: 'pillars',
      options: [
        { label: '4-Column Icon Pillars (White Band)', value: 'pillars' },
        { label: '3-Column Compact Cards (No Band)', value: 'compact' },
      ],
      admin: {
        description: '"Pillars" renders the 4-column icon grid; "Compact" renders the 3-column commitment cards.',
      },
    },
    {
      name: 'badge',
      type: 'text',
      localized: true,
      label: 'Section Eyebrow Badge',
      admin: {
        placeholder: 'e.g. OUR COMMITMENTS',
      },
    },
    {
      name: 'heading',
      type: 'text',
      localized: true,
      label: 'Section Heading',
      admin: {
        placeholder: 'e.g. What Guides Every Formula',
      },
    },
    {
      name: 'subtitle',
      type: 'textarea',
      localized: true,
      label: 'Section Subheading',
      admin: {
        placeholder: 'Short overview below heading...',
      },
    },
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      label: 'Pillar / Feature Cards',
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: ROW_LABEL_COMPONENT,
        },
      },
      fields: [
        {
          name: 'iconType',
          type: 'select',
          label: 'Card Icon',
          defaultValue: 'leaf',
          options: [
            { label: 'No Icon', value: 'none' },
            { label: 'Botanical Leaf', value: 'leaf' },
            { label: 'Shield & Quality', value: 'shield' },
            { label: 'Sparkles & Mindful', value: 'sparkles' },
            { label: 'Heart & Care', value: 'heart' },
            { label: 'Award & Certified', value: 'award' },
          ],
        },
        {
          name: 'title',
          type: 'text',
          required: true,
          localized: true,
          label: 'Card Title',
          admin: {
            placeholder: 'e.g. Botanical Simplicity',
          },
        },
        {
          name: 'description',
          type: 'textarea',
          required: true,
          localized: true,
          label: 'Card Description',
          admin: {
            placeholder: 'Short description for this pillar...',
          },
        },
        {
          name: 'linkText',
          type: 'text',
          localized: true,
          label: 'Optional Link Label',
          admin: {
            placeholder: 'e.g. Learn more',
          },
        },
        cmsLinkField({
          name: 'linkUrl',
          label: 'Optional Link URL',
          placeholder: '/products',
        }),
      ],
    },
  ],
}
