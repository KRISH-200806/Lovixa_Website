import type { Block } from 'payload'
import { anchorIdField, ROW_LABEL_COMPONENT } from './_shared'

export const NewsletterBlock: Block = {
  slug: 'newsletter',
  interfaceName: 'NewsletterBlockType',
  labels: {
    singular: 'Newsletter Signup',
    plural: 'Newsletter Signups',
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
      required: true,
      localized: true,
      label: 'Newsletter Heading',
      defaultValue: 'JOIN THE LOVIXA FAMILY',
      admin: {
        placeholder: 'JOIN THE LOVIXA FAMILY',
      },
    },
    {
      name: 'subheading',
      type: 'textarea',
      localized: true,
      label: 'Newsletter Subheading',
      defaultValue:
        'Get 10% off your first order + exclusive offers, beauty tips, and early access to new launches',
    },
    {
      name: 'emailPlaceholder',
      type: 'text',
      localized: true,
      label: 'Email Input Placeholder',
      defaultValue: 'Enter your email address',
    },
    {
      name: 'buttonText',
      type: 'text',
      required: true,
      localized: true,
      label: 'Subscribe Button Label',
      defaultValue: 'SUBSCRIBE',
    },
  ],
}
