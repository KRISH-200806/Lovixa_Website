import type { GlobalConfig } from 'payload'
import { isAdminOrEditor } from '@/access/cms'
import { globalTag } from '@/lib/cms/cache-tags'
import {
  DEFAULT_BLOG_CATEGORIES,
  DEFAULT_BLOG_SETTINGS,
} from '@/lib/cms/blog-settings-defaults'
import { validateCmsUrl } from '@/lib/cms/validate-link'

export const BlogSettings: GlobalConfig = {
  slug: 'blog-settings',
  label: 'Blog Settings & CTA',
  admin: {
    group: 'Content',
    description:
      'Manage blog filter category tabs, search/empty-state labels, and the default CTA card rendered inside articles.',
  },
  access: {
    read: () => true,
    update: isAdminOrEditor,
  },
  hooks: {
    afterChange: [
      async ({ doc, req }) => {
        try {
          const { clearStorefrontCache } = await import('@/lib/cms/products')
          clearStorefrontCache()
        } catch {}
        if (req?.context?.skipRevalidate) return doc
        try {
          const { revalidatePath, revalidateTag } = await import('next/cache')
          revalidatePath('/blog')
          revalidatePath('/blog/[slug]', 'page')
          revalidateTag('blog-settings')
          revalidateTag(globalTag('blog-settings'))
          revalidateTag('blog-posts')
          revalidateTag('cms-storefront')
        } catch {}
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'allCategoryLabel',
      type: 'text',
      label: '"All" Filter Tab Label',
      defaultValue: DEFAULT_BLOG_SETTINGS.allCategoryLabel,
    },
    {
      name: 'categories',
      type: 'array',
      label: 'Blog Filter Categories',
      defaultValue: DEFAULT_BLOG_CATEGORIES.map((c) => ({ ...c })),
      admin: {
        description:
          'Category filter tabs displayed on /blog. Slug must match the category value saved on blog posts.',
      },
      fields: [
        {
          name: 'slug',
          type: 'text',
          required: true,
          label: 'Category Slug / Value',
        },
        {
          name: 'label',
          type: 'text',
          required: true,
          label: 'Display Label',
        },
      ],
    },
    {
      name: 'searchPlaceholder',
      type: 'text',
      label: 'Search Input Placeholder',
      defaultValue: DEFAULT_BLOG_SETTINGS.searchPlaceholder,
    },
    {
      name: 'emptyStateHeading',
      type: 'text',
      label: 'Empty Filter Heading',
      defaultValue: DEFAULT_BLOG_SETTINGS.emptyStateHeading,
    },
    {
      name: 'emptyStateText',
      type: 'textarea',
      label: 'Empty Filter Message',
      defaultValue: DEFAULT_BLOG_SETTINGS.emptyStateText,
    },
    {
      name: 'resetButtonLabel',
      type: 'text',
      label: 'Reset Filters Button Label',
      defaultValue: DEFAULT_BLOG_SETTINGS.resetButtonLabel,
    },
    {
      name: 'postCta',
      type: 'group',
      label: 'Default Article CTA Card & Share Bar',
      fields: [
        {
          name: 'eyebrow',
          type: 'text',
          label: 'CTA Eyebrow Badge',
          defaultValue: DEFAULT_BLOG_SETTINGS.postCta.eyebrow,
        },
        {
          name: 'heading',
          type: 'text',
          label: 'CTA Heading',
          defaultValue: DEFAULT_BLOG_SETTINGS.postCta.heading,
        },
        {
          name: 'text',
          type: 'textarea',
          label: 'CTA Subtext (Optional)',
        },
        {
          name: 'buttonLabel',
          type: 'text',
          label: 'CTA Button Label',
          defaultValue: DEFAULT_BLOG_SETTINGS.postCta.buttonLabel,
        },
        {
          name: 'buttonLink',
          type: 'text',
          label: 'CTA Button URL',
          defaultValue: DEFAULT_BLOG_SETTINGS.postCta.buttonLink,
          validate: (val: unknown) => validateCmsUrl(val),
        },
        {
          name: 'shareHeading',
          type: 'text',
          label: 'Bottom Share Heading',
          defaultValue: DEFAULT_BLOG_SETTINGS.postCta.shareHeading,
        },
        {
          name: 'shareText',
          type: 'text',
          label: 'Bottom Share Subtext',
          defaultValue: DEFAULT_BLOG_SETTINGS.postCta.shareText,
        },
      ],
    },
  ],
}
