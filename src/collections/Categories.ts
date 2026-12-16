import type { CollectionConfig } from 'payload'
import { docTag, listTag } from '@/lib/cms/cache-tags'
import { stripSystemFieldsBeforeOperation } from '@/hooks/stripSystemFields'
import { syncSlugChangeRedirect } from '@/lib/cms/slug-redirects'
import {
  validateSeoDescriptionLength,
  validateSeoTitleLength,
} from '@/lib/seo/validation'

export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: {
    useAsTitle: 'name',
    group: 'Catalog',
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => Boolean(user && user.role !== 'customer'),
    update: ({ req: { user } }) => Boolean(user && user.role !== 'customer'),
    delete: ({ req: { user } }) => Boolean(user && user.role === 'admin'),
  },
  hooks: {
    beforeOperation: [stripSystemFieldsBeforeOperation],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        try {
          const { clearStorefrontCache } = await import('@/lib/cms/products')
          clearStorefrontCache()
        } catch {}
        await syncSlugChangeRedirect({
          collection: 'categories',
          doc,
          previousDoc,
          operation,
          req,
        })
        if (req?.context?.skipRevalidate) return doc
        try {
          const { revalidatePath, revalidateTag } = await import('next/cache')
          revalidatePath('/')
          revalidatePath('/products')
          revalidatePath('/collections')
          revalidatePath('/sitemap.xml')
          revalidatePath('/llms.txt')
          if (doc?.slug) {
            revalidatePath(`/collections/${doc.slug}`)
            revalidateTag(docTag('categories', String(doc.slug)))
          }
          if (previousDoc?.slug && previousDoc.slug !== doc?.slug) {
            revalidatePath(`/collections/${previousDoc.slug}`)
            revalidateTag(docTag('categories', String(previousDoc.slug)))
          }
          revalidateTag('categories')
          revalidateTag(listTag('categories'))
          revalidateTag('cms-storefront')
        } catch {}
        return doc
      },
    ],
    afterDelete: [
      async ({ doc }) => {
        try {
          const { clearStorefrontCache } = await import('@/lib/cms/products')
          clearStorefrontCache()
        } catch {}
        try {
          const { revalidatePath, revalidateTag } = await import('next/cache')
          revalidatePath('/')
          revalidatePath('/products')
          revalidatePath('/collections')
          revalidatePath('/sitemap.xml')
          revalidatePath('/llms.txt')
          if (doc?.slug) {
            revalidatePath(`/collections/${doc.slug}`)
            revalidateTag(docTag('categories', String(doc.slug)))
          }
          revalidateTag('categories')
          revalidateTag(listTag('categories'))
          revalidateTag('cms-storefront')
        } catch {}
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'h1Title',
      type: 'text',
      label: 'Display H1 Heading (Optional Override)',
      admin: {
        description: 'Optional visible H1 wording distinct from SEO Meta Title. Falls back to Category Name.',
      },
    },
    {
      name: 'highlightTitle',
      type: 'text',
      label: 'Hero Highlight Subtitle',
      defaultValue: 'Thoughtfully Formulated Rituals',
      admin: {
        placeholder: 'e.g. Thoughtfully Formulated Rituals',
        description: 'Italic highlight subtitle rendered below the category name on /collections/[slug].',
      },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'description',
      type: 'textarea',
    },
    {
      name: 'badge',
      type: 'text',
      label: 'Category Badge Tag',
      defaultValue: 'Botanical Hair Care',
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'categories',
    },
    {
      name: 'attributes',
      type: 'array',
      label: 'Category-Specific Filterable Attributes',
      admin: {
        description: 'Define filterable attribute facets for this category (e.g. Hair Type, Hair Concern, Volume/Size)',
      },
      fields: [
        { name: 'name', type: 'text', required: true, label: 'Attribute Name (e.g. Hair Concern)' },
        { name: 'slug', type: 'text', required: true, label: 'Attribute Key (e.g. concern)' },
        {
          name: 'options',
          type: 'array',
          label: 'Filter Options',
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'value', type: 'text', required: true },
          ],
        },
      ],
    },
    {
      name: 'seo',
      type: 'group',
      label: 'SEO Metadata',
      fields: [
        {
          name: 'metaTitle',
          type: 'text',
          label: 'SEO Title (<= 60 chars)',
          validate: (val: unknown) => validateSeoTitleLength(val),
          admin: { description: 'Recommended <= 60 characters and distinct from the category H1.' },
        },
        {
          name: 'metaDescription',
          type: 'textarea',
          label: 'Meta Description (<= 155 chars)',
          validate: (val: unknown) => validateSeoDescriptionLength(val),
          admin: { description: 'Recommended <= 155 characters.' },
        },
        { name: 'canonicalUrl', type: 'text', label: 'Canonical URL' },
        { name: 'ogImage', type: 'upload', relationTo: 'media', label: 'Meta / Open Graph Image' },
        { name: 'noIndex', type: 'checkbox', label: 'Disallow Indexing (noindex)', defaultValue: false },
      ],
    },
  ],
}
