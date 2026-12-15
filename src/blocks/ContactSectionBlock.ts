import type { Block } from 'payload'
import { anchorIdField, cmsLinkField, ROW_LABEL_COMPONENT } from './_shared'

export const ContactSectionBlock: Block = {
  slug: 'contactSection',
  interfaceName: 'ContactSectionBlockType',
  labels: {
    singular: 'Contact Section',
    plural: 'Contact Sections',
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
      label: 'Form Section Heading',
      defaultValue: 'Send Us A Message',
      admin: {
        placeholder: 'e.g. Send Us A Message',
      },
    },
    {
      name: 'introSubtitle',
      type: 'textarea',
      localized: true,
      label: 'Intro Subheading',
      defaultValue:
        'Fill the form below and one of our concierge team members will respond within 24 business hours to assist you with your routine or order inquiries.',
    },
    {
      name: 'phone',
      type: 'text',
      label: 'Customer Care Phone',
      defaultValue: '+91 97124 60509',
      admin: {
        placeholder: '+91 97124 60509',
      },
    },
    {
      name: 'supportHours',
      type: 'text',
      localized: true,
      label: 'Support Hours',
      defaultValue: 'Mon - Sat: 10:00 AM – 6:00 PM',
    },
    {
      name: 'email',
      type: 'text',
      label: 'Concierge Email',
      defaultValue: 'lovixacosmetic@gmail.com',
    },
    {
      name: 'emailNote',
      type: 'text',
      localized: true,
      label: 'Email Support Note',
      defaultValue: 'Dedicated support within 24 business hours',
    },
    {
      name: 'address',
      type: 'textarea',
      localized: true,
      label: 'Office Address',
      defaultValue: 'Yogi Chowk Rd, Jai Bhawani Society, Punagam, Varachha, Surat, Gujarat 395011',
    },
    {
      name: 'whatsappNumber',
      type: 'text',
      label: 'WhatsApp Number (Digits Only)',
      defaultValue: '919712460509',
      admin: {
        placeholder: '919712460509',
      },
    },
    {
      name: 'submitButtonLabel',
      type: 'text',
      localized: true,
      label: 'Submit Button Label',
      defaultValue: 'Submit Message',
    },
    {
      name: 'whatsappCardHeading',
      type: 'text',
      localized: true,
      label: 'WhatsApp Card Heading',
      defaultValue: 'Direct WhatsApp Concierge',
    },
    {
      name: 'whatsappCardSubtitle',
      type: 'text',
      localized: true,
      label: 'WhatsApp Card Subtitle',
      defaultValue: 'Quick assistance with order status, product routines, or dispatch inquiries.',
    },
    {
      name: 'whatsappButtonLabel',
      type: 'text',
      localized: true,
      label: 'WhatsApp Button Label',
      defaultValue: 'Chat Now',
    },
    {
      name: 'mapEyebrow',
      type: 'text',
      localized: true,
      label: 'Location Map Eyebrow',
      defaultValue: 'OUR REGISTERED LOCATION',
    },
    {
      name: 'mapHeading',
      type: 'text',
      localized: true,
      label: 'Location Map Heading',
      defaultValue: 'Find LOVIXA in Surat, Gujarat',
    },
    {
      name: 'mapButtonLabel',
      type: 'text',
      localized: true,
      label: 'Location Map Button Label',
      defaultValue: 'Get Directions',
    },
    {
      name: 'showcaseImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Contact Showcase Image (Upload)',
    },
    cmsLinkField({
      name: 'showcaseImageUrl',
      label: 'Fallback Showcase Image Path / URL',
      defaultValue: '/images/contact-us-image.webp',
      placeholder: '/images/contact-us-image.webp',
    }),
    {
      name: 'showcaseImageAlt',
      type: 'text',
      localized: true,
      label: 'Showcase Image Alt Text',
      defaultValue: 'LOVIXA Customer Concierge & Assistance',
    },
    {
      name: 'socialLinks',
      type: 'array',
      label: 'Social Links',
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: ROW_LABEL_COMPONENT,
        },
      },
      fields: [
        {
          name: 'platform',
          type: 'select',
          required: true,
          options: [
            { label: 'Facebook', value: 'facebook' },
            { label: 'Instagram', value: 'instagram' },
            { label: 'YouTube', value: 'youtube' },
            { label: 'LinkedIn', value: 'linkedin' },
          ],
        },
        cmsLinkField({
          name: 'url',
          label: 'Profile URL',
          required: true,
          placeholder: 'https://www.instagram.com/lovixa_cosmetic',
        }),
      ],
    },
  ],
}
