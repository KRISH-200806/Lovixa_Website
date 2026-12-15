import type { Block } from 'payload'
import { anchorIdField, cmsLinkField, ROW_LABEL_COMPONENT } from './_shared'

export const CtaBannerBlock: Block = {
  slug: 'ctaBanner',
  interfaceName: 'CtaBannerBlockType',
  labels: {
    singular: 'CTA Banner',
    plural: 'CTA Banners',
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
      defaultValue: 'HERE FOR YOU',
      admin: {
        placeholder: 'e.g. HERE FOR YOU',
      },
    },
    {
      name: 'heading',
      type: 'text',
      required: true,
      localized: true,
      label: 'CTA Heading',
      defaultValue: 'Have a Question About Our Formulations?',
      admin: {
        placeholder: 'e.g. Have a Question About Our Formulations?',
      },
    },
    {
      name: 'subtitle',
      type: 'textarea',
      localized: true,
      label: 'CTA Subheading / Description',
      defaultValue:
        'Our customer concierge team is available to assist you with product details, order inquiries, and care recommendations.',
    },
    {
      name: 'buttonText',
      type: 'text',
      required: true,
      localized: true,
      label: 'Primary Button Label',
      defaultValue: 'Contact Concierge',
      admin: {
        placeholder: 'e.g. Contact Concierge',
      },
    },
    cmsLinkField({
      name: 'buttonLink',
      label: 'Primary Button Link',
      required: true,
      defaultValue: '/contact',
      placeholder: '/contact',
    }),
    {
      name: 'secondaryButtonText',
      type: 'text',
      localized: true,
      label: 'Secondary Button Label (Optional)',
      admin: {
        placeholder: 'e.g. Explore Products',
      },
    },
    cmsLinkField({
      name: 'secondaryButtonLink',
      label: 'Secondary Button Link',
      placeholder: '/products',
    }),
  ],
}
