import type { Block } from 'payload'
import { anchorIdField, cmsLinkField, ROW_LABEL_COMPONENT } from './_shared'

export const SplitStoryBlock: Block = {
  slug: 'splitStory',
  interfaceName: 'SplitStoryBlockType',
  labels: {
    singular: 'Split Story',
    plural: 'Split Story Sections',
  },
  admin: {
    components: {
      Label: ROW_LABEL_COMPONENT,
    },
  },
  fields: [
    anchorIdField(),
    {
      name: 'badge',
      type: 'text',
      localized: true,
      label: 'Eyebrow Badge',
      admin: {
        placeholder: 'e.g. THE LOVIXA DIFFERENCE',
      },
    },
    {
      name: 'heading',
      type: 'text',
      required: true,
      localized: true,
      label: 'Story Heading',
      admin: {
        placeholder: 'e.g. Formulated for real hair and scalp, designed for everyday confidence.',
      },
    },
    {
      name: 'paragraphs',
      type: 'array',
      required: true,
      minRows: 1,
      label: 'Story Paragraphs',
      admin: {
        initCollapsed: false,
        description: 'Ordered story paragraphs displayed beside the image.',
        components: {
          RowLabel: ROW_LABEL_COMPONENT,
        },
      },
      fields: [
        {
          name: 'text',
          type: 'textarea',
          required: true,
          localized: true,
          label: 'Paragraph Text',
          admin: {
            placeholder: 'Write a story paragraph...',
          },
        },
      ],
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Story Image (Upload)',
    },
    cmsLinkField({
      name: 'imageUrl',
      label: 'Fallback Story Image Path / URL',
      defaultValue: '/images/about-follower.webp',
      placeholder: '/images/about-follower.webp',
    }),
    {
      name: 'imageAlt',
      type: 'text',
      localized: true,
      label: 'Story Image Alt Text',
      defaultValue: 'LOVIXA Lifestyle & Self-Care',
      admin: {
        placeholder: 'Describe the story image for accessibility',
      },
    },
    {
      name: 'imagePosition',
      type: 'select',
      label: 'Image Position (Desktop)',
      defaultValue: 'left',
      options: [
        { label: 'Image Left / Story Right', value: 'left' },
        { label: 'Story Left / Image Right', value: 'right' },
      ],
    },
    {
      name: 'primaryButtonText',
      type: 'text',
      localized: true,
      label: 'Primary Button Label',
      admin: {
        placeholder: 'e.g. Explore Collection',
      },
    },
    cmsLinkField({
      name: 'primaryButtonLink',
      label: 'Primary Button Link',
      defaultValue: '/products',
      placeholder: '/products',
    }),
    {
      name: 'secondaryButtonText',
      type: 'text',
      localized: true,
      label: 'Secondary Button Label',
      admin: {
        placeholder: 'e.g. Get in Touch',
      },
    },
    cmsLinkField({
      name: 'secondaryButtonLink',
      label: 'Secondary Button Link',
      defaultValue: '/contact',
      placeholder: '/contact',
    }),
  ],
}
