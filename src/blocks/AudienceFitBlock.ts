import type { Block } from 'payload'
import { anchorIdField } from './_shared'

export const AudienceFitBlock: Block = {
  slug: 'audienceFit',
  interfaceName: 'AudienceFitBlock',
  labels: {
    singular: 'Who Is This For / Best For / When To Use',
    plural: 'Audience Suitability Blocks',
  },
  fields: [
    anchorIdField(),
    {
      name: 'eyebrow',
      type: 'text',
      localized: true,
      defaultValue: 'WHO IS THIS FOR',
      label: 'Eyebrow Label',
    },
    {
      name: 'heading',
      type: 'text',
      localized: true,
      required: true,
      defaultValue: 'Suitability & When To Use',
      label: 'Section Heading',
    },
    {
      name: 'bestForHeading',
      type: 'text',
      localized: true,
      defaultValue: 'Best For',
      label: 'Best For Column Heading',
    },
    {
      name: 'bestForItems',
      type: 'array',
      label: 'Best For Points',
      fields: [
        { name: 'text', type: 'text', localized: true, required: true, label: 'Point' },
      ],
    },
    {
      name: 'whenToUseHeading',
      type: 'text',
      localized: true,
      defaultValue: 'When To Use',
      label: 'When To Use Column Heading',
    },
    {
      name: 'whenToUseItems',
      type: 'array',
      label: 'When To Use Points',
      fields: [
        { name: 'text', type: 'text', localized: true, required: true, label: 'Point' },
      ],
    },
    {
      name: 'notSuitableHeading',
      type: 'text',
      localized: true,
      defaultValue: 'Important Suitability Note',
      label: 'Caution / Exclusion Heading',
    },
    {
      name: 'notSuitableNote',
      type: 'textarea',
      localized: true,
      label: 'Exclusion / Caution Note (Optional)',
    },
  ],
}
