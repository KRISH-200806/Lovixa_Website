import type { Block } from 'payload'
import { anchorIdField } from './_shared'

export const DefinitionBlock: Block = {
  slug: 'definitionBox',
  interfaceName: 'DefinitionBlock',
  labels: {
    singular: 'Definition Box ("What Is ...")',
    plural: 'Definition Boxes',
  },
  fields: [
    anchorIdField(),
    {
      name: 'eyebrow',
      type: 'text',
      localized: true,
      defaultValue: 'PLAIN-LANGUAGE DEFINITION',
      label: 'Eyebrow Label',
    },
    {
      name: 'termHeading',
      type: 'text',
      localized: true,
      required: true,
      label: 'Definition Question / Heading (e.g. What Is Botanical Hair Wellness?)',
    },
    {
      name: 'definition',
      type: 'textarea',
      localized: true,
      required: true,
      label: 'Plain-Language Definition',
    },
    {
      name: 'contextNote',
      type: 'textarea',
      localized: true,
      label: 'Additional Context (Optional)',
    },
  ],
}
