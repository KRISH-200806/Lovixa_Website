import type { Block } from 'payload'
import { anchorIdField, ROW_LABEL_COMPONENT } from './_shared'

export const FaqAccordionBlock: Block = {
  slug: 'faqAccordion',
  interfaceName: 'FaqAccordionBlockType',
  labels: {
    singular: 'FAQ Accordion',
    plural: 'FAQ Accordions',
  },
  admin: {
    components: {
      Label: ROW_LABEL_COMPONENT,
    },
  },
  fields: [
    anchorIdField(),
    {
      name: 'eyebrow',
      type: 'text',
      localized: true,
      label: 'Eyebrow Label',
      admin: {
        placeholder: 'e.g. CLEAR & HONEST ANSWERS',
      },
    },
    {
      name: 'heading',
      type: 'text',
      localized: true,
      label: 'Section Heading',
      admin: {
        placeholder: 'e.g. Frequently Asked Questions',
      },
    },
    {
      name: 'subtitle',
      type: 'textarea',
      localized: true,
      label: 'Section Subheading',
      admin: {
        placeholder: 'Short intro above FAQ accordions...',
      },
    },
    {
      name: 'enableCategoryFilter',
      type: 'checkbox',
      label: 'Show Category Filter Pills',
      defaultValue: true,
    },
    {
      name: 'categories',
      type: 'array',
      label: 'Category Filter Tabs (Optional — defaults to standard 5 tabs)',
      admin: {
        initCollapsed: true,
        description: 'Customize filter pill labels and order. Value must match item categories.',
        components: {
          RowLabel: ROW_LABEL_COMPONENT,
        },
      },
      fields: [
        {
          name: 'value',
          type: 'select',
          required: true,
          defaultValue: 'all',
          options: [
            { label: 'All (all)', value: 'all' },
            { label: 'Products (products)', value: 'products' },
            { label: 'Usage (usage)', value: 'usage' },
            { label: 'Orders (orders)', value: 'orders' },
            { label: 'Shipping (shipping)', value: 'shipping' },
          ],
        },
        {
          name: 'label',
          type: 'text',
          required: true,
          localized: true,
          label: 'Tab Label',
          admin: {
            placeholder: 'e.g. Formulations & Products',
          },
        },
      ],
    },
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      label: 'FAQ Items',
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: ROW_LABEL_COMPONENT,
        },
      },
      fields: [
        {
          name: 'question',
          type: 'text',
          required: true,
          localized: true,
          label: 'Question',
          admin: {
            placeholder: 'e.g. What products does LOVIXA currently offer?',
          },
        },
        {
          name: 'answer',
          type: 'textarea',
          required: true,
          localized: true,
          label: 'Answer',
          admin: {
            placeholder: 'Write clear, helpful answer...',
          },
        },
        {
          name: 'category',
          type: 'select',
          label: 'Category',
          defaultValue: 'all',
          options: [
            { label: 'General / All', value: 'all' },
            { label: 'Products & Ingredients', value: 'products' },
            { label: 'Usage & Rituals', value: 'usage' },
            { label: 'Orders & Payments', value: 'orders' },
            { label: 'Shipping & Delivery', value: 'shipping' },
          ],
        },
      ],
    },
  ],
}
