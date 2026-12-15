import type { Block } from 'payload'
import { anchorIdField, cmsLinkField, ROW_LABEL_COMPONENT } from './_shared'

export const HeroBannerBlock: Block = {
  slug: 'heroBanner',
  interfaceName: 'HeroBannerBlockType',
  labels: {
    singular: 'Hero Banner',
    plural: 'Hero Banners',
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
      label: 'Top Eyebrow Badge',
      admin: {
        placeholder: 'e.g. OUR PHILOSOPHY',
        description: 'Small uppercase eyebrow shown above the hero title.',
      },
    },
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
      label: 'Hero Heading',
      admin: {
        placeholder: 'e.g. Beauty Inspired by Nature.',
      },
    },
    {
      name: 'highlightTitle',
      type: 'text',
      localized: true,
      label: 'Highlight / Secondary Heading',
      admin: {
        placeholder: 'e.g. Thoughtfully Yours.',
        description: 'Optional italic accent line rendered below the main heading.',
      },
    },
    {
      name: 'subtitle',
      type: 'textarea',
      localized: true,
      label: 'Hero Subheading',
      admin: {
        placeholder: 'Short description shown inside the banner...',
      },
    },
    {
      name: 'breadcrumbLabel',
      type: 'text',
      localized: true,
      label: 'Breadcrumb Label',
      admin: {
        placeholder: 'e.g. Our Story (defaults to title if empty)',
      },
    },
    {
      name: 'parentBreadcrumbLabel',
      type: 'text',
      localized: true,
      label: 'Parent Breadcrumb Label (Optional)',
      admin: {
        placeholder: 'e.g. Help & Support',
      },
    },
    cmsLinkField({
      name: 'parentBreadcrumbLink',
      label: 'Parent Breadcrumb Link (Optional)',
      placeholder: '/contact',
    }),
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Banner Image (Upload)',
    },
    cmsLinkField({
      name: 'imageUrl',
      label: 'Fallback Banner Image Path / URL',
      defaultValue: '/images/lovixa-story.jpg',
      placeholder: '/images/lovixa-story.jpg',
      description: 'Used when no uploaded media is selected.',
    }),
    {
      name: 'imageAlt',
      type: 'text',
      localized: true,
      label: 'Banner Image Alt Text',
      admin: {
        placeholder: 'e.g. LOVIXA Cosmetic Botanical Story',
      },
    },
    {
      name: 'primaryButtonText',
      type: 'text',
      localized: true,
      label: 'Primary Button Label (Optional)',
      admin: {
        placeholder: 'e.g. Explore Collection',
      },
    },
    cmsLinkField({
      name: 'primaryButtonLink',
      label: 'Primary Button Link',
      placeholder: '/products',
    }),
    {
      name: 'secondaryButtonText',
      type: 'text',
      localized: true,
      label: 'Secondary Button Label (Optional)',
      admin: {
        placeholder: 'e.g. Contact Us',
      },
    },
    cmsLinkField({
      name: 'secondaryButtonLink',
      label: 'Secondary Button Link',
      placeholder: '/contact',
    }),
  ],
}
