import type { Block } from 'payload'
import { anchorIdField, cmsLinkField, ROW_LABEL_COMPONENT } from './_shared'

export const RichTextBlock: Block = {
  slug: 'richText',
  interfaceName: 'RichTextBlockType',
  labels: {
    singular: 'Rich Text / Editorial',
    plural: 'Rich Text / Editorial Sections',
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
      label: 'Layout Style',
      defaultValue: 'card',
      options: [
        { label: 'Editorial Centered Intro (Eyebrow + Divider)', value: 'editorial' },
        { label: 'Prose Card (White Container)', value: 'card' },
      ],
      admin: {
        description: 'Use "Editorial Centered Intro" for About purpose intros; "Prose Card" for formatted body copy.',
      },
    },
    {
      name: 'eyebrow',
      type: 'text',
      localized: true,
      label: 'Eyebrow Badge',
      admin: {
        placeholder: 'e.g. OUR PURPOSE',
      },
    },
    {
      name: 'heading',
      type: 'text',
      localized: true,
      label: 'Section Heading',
      admin: {
        placeholder: 'e.g. Care that feels thoughtful, gentle, and authentically personal.',
      },
    },
    {
      name: 'subheading',
      type: 'textarea',
      localized: true,
      label: 'Editorial Paragraph / Subheading',
      admin: {
        placeholder: 'Plain paragraph text (used for editorial intro or above rich text)...',
      },
    },
    {
      name: 'content',
      type: 'richText',
      localized: true,
      label: 'Formatted Rich Text Content (Optional)',
    },
    {
      name: 'buttonText',
      type: 'text',
      localized: true,
      label: 'Optional Button Label',
      admin: {
        placeholder: 'e.g. Explore Collection',
      },
    },
    cmsLinkField({
      name: 'buttonLink',
      label: 'Optional Button Link',
      placeholder: '/products',
    }),
  ],
}
