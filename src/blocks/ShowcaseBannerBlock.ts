import type { Block } from 'payload'
import { anchorIdField, cmsLinkField, ROW_LABEL_COMPONENT } from './_shared'

export const ShowcaseBannerBlock: Block = {
  slug: 'showcaseBanner',
  interfaceName: 'ShowcaseBannerBlockType',
  labels: {
    singular: 'Showcase Banner',
    plural: 'Showcase Banners',
  },
  admin: {
    components: {
      Label: ROW_LABEL_COMPONENT,
    },
  },
  fields: [
    anchorIdField(),
    {
      name: 'heading',
      type: 'text',
      localized: true,
      label: 'Optional Heading',
      admin: {
        placeholder: 'Optional heading above showcase image',
      },
    },
    {
      name: 'subheading',
      type: 'textarea',
      localized: true,
      label: 'Optional Subheading',
      admin: {
        placeholder: 'Optional caption or subtitle...',
      },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Showcase Image (Upload)',
    },
    cmsLinkField({
      name: 'imageUrl',
      label: 'Fallback Showcase Image Path / URL',
      defaultValue: '/images/about-all-products.webp',
      placeholder: '/images/about-all-products.webp',
    }),
    {
      name: 'imageAlt',
      type: 'text',
      required: true,
      localized: true,
      label: 'Showcase Image Alt Text',
      defaultValue: 'LOVIXA Botanical Formulations Showcase',
      admin: {
        placeholder: 'e.g. LOVIXA Botanical Formulations Showcase',
      },
    },
    {
      name: 'buttonText',
      type: 'text',
      localized: true,
      label: 'Optional Button Label',
      admin: {
        placeholder: 'e.g. Shop Collection',
      },
    },
    cmsLinkField({
      name: 'buttonLink',
      label: 'Optional Button Link',
      placeholder: '/products',
    }),
  ],
}
