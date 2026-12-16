import type { Block } from 'payload'
import { anchorIdField } from './_shared'

export const ComparisonTableBlock: Block = {
  slug: 'comparisonTable',
  interfaceName: 'ComparisonTableBlock',
  labels: {
    singular: 'Accessible Comparison Table',
    plural: 'Accessible Comparison Tables',
  },
  fields: [
    anchorIdField(),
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
      label: 'Table Heading',
    },
    {
      name: 'caption',
      type: 'text',
      localized: true,
      label: 'Table Caption / Summary Note',
    },
    {
      name: 'columns',
      type: 'array',
      minRows: 2,
      maxRows: 6,
      required: true,
      label: 'Column Headers (Excluding First Row Label Column)',
      fields: [
        {
          name: 'label',
          type: 'text',
          localized: true,
          required: true,
          label: 'Column Title',
        },
      ],
    },
    {
      name: 'rows',
      type: 'array',
      minRows: 1,
      required: true,
      label: 'Table Rows',
      fields: [
        {
          name: 'label',
          type: 'text',
          localized: true,
          required: true,
          label: 'Row Heading',
        },
        {
          name: 'cells',
          type: 'array',
          minRows: 1,
          required: true,
          label: 'Cell Values (In Column Order)',
          fields: [
            {
              name: 'value',
              type: 'text',
              localized: true,
              required: true,
              label: 'Cell Text',
            },
          ],
        },
      ],
    },
  ],
}
