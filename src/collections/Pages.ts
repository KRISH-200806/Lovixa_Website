import type { CollectionBeforeValidateHook, CollectionConfig, TextFieldSingleValidation } from 'payload'
import { isAdmin, isAdminOrEditor, publicReadPublishedPages } from '@/access/cms'
import { PAGE_BLOCKS } from '@/blocks'
import { stripSystemFieldsBeforeOperation } from '@/hooks/stripSystemFields'
import { revalidatePageCache } from '@/lib/cms/revalidate-pages'
import { ensureUniqueSlug, formatSlug, validatePageSlug } from '@/lib/cms/slug'
import { syncSlugChangeRedirect } from '@/lib/cms/slug-redirects'
import {
  validateSeoDescriptionLength,
  validateSeoTitleLength,
} from '@/lib/seo/validation'

const autoPopulatePageSlug: CollectionBeforeValidateHook = async ({
  data,
  originalDoc,
  req,
}) => {
  if (!data || typeof data !== 'object') return data
  const mutable = { ...(data as Record<string, unknown>) }

  const incomingSlug = typeof mutable.slug === 'string' ? mutable.slug.trim() : ''
  const existingSlug =
    originalDoc && typeof (originalDoc as Record<string, unknown>).slug === 'string'
      ? ((originalDoc as Record<string, unknown>).slug as string).trim()
      : ''

  // Never change existing slugs when omitted on update
  if (!incomingSlug && existingSlug) {
    mutable.slug = existingSlug
    return mutable
  }

  if (incomingSlug) {
    mutable.slug = incomingSlug
    return mutable
  }

  // Auto-generate from title when slug is empty
  const title = typeof mutable.title === 'string' ? mutable.title.trim() : ''
  if (!title) return mutable

  const baseSlug = formatSlug(title) || 'page'
  const existingSlugs: string[] = []

  if (req?.payload) {
    try {
      const existing = await req.payload.find({
        collection: 'pages',
        limit: 500,
        depth: 0,
        draft: true,
        overrideAccess: true,
      })
      const currentId =
        originalDoc && (originalDoc as Record<string, unknown>).id != null
          ? String((originalDoc as Record<string, unknown>).id)
          : null

      for (const doc of existing.docs || []) {
        const record = doc as unknown as Record<string, unknown>
        if (currentId && record.id != null && String(record.id) === currentId) continue
        if (typeof record.slug === 'string' && record.slug.trim()) {
          existingSlugs.push(record.slug.trim())
        }
      }
    } catch {
      // Fallback to baseSlug if query unavailable
    }
  }

  mutable.slug = ensureUniqueSlug(baseSlug, existingSlugs)
  return mutable
}

function buildPreviewPath(slugValue: unknown, live = false): string {
  const slug =
    typeof slugValue === 'string' && slugValue.trim() ? slugValue.trim() : 'about'
  const query = new URLSearchParams({ slug })
  if (live) query.set('live', '1')
  return `/api/preview?${query.toString()}`
}

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: {
    singular: 'Page & Policy',
    plural: 'Pages & Policies (About, Privacy, Terms, Shipping, Return, FAQ, Contact)',
  },
  versions: {
    drafts: true,
    maxPerDoc: 25,
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'isPublished', 'updatedAt'],
    group: 'Website Pages & Policies',
    description:
      'Edit page layouts with modular blocks, SEO metadata, and publication settings. Supports drafts & live preview.',
    preview: (doc) => buildPreviewPath(doc?.slug),
    livePreview: {
      url: ({ data }) => buildPreviewPath(data?.slug, true),
    },
  },
  access: {
    read: publicReadPublishedPages,
    readVersions: isAdminOrEditor,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  hooks: {
    beforeOperation: [stripSystemFieldsBeforeOperation],
    beforeValidate: [autoPopulatePageSlug],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        await syncSlugChangeRedirect({
          collection: 'pages',
          doc,
          previousDoc,
          operation,
          req,
        })
        if (req?.context?.skipRevalidate) return doc
        // Skip cache bust when saving a draft of an unpublished doc; bust if published or transitioning from published
        const isDraftOnly =
          doc?._status === 'draft' && previousDoc?._status !== 'published'
        if (!isDraftOnly) {
          await revalidatePageCache(doc, previousDoc)
        }
        return doc
      },
    ],
    afterDelete: [
      async ({ doc }) => {
        await revalidatePageCache(doc)
        return doc
      },
    ],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          description: 'Build page sections with drag-and-drop content blocks.',
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
              label: 'Page Title',
              admin: {
                placeholder: 'e.g. About Us (Our Story & Philosophy)',
                description: 'Internal and default display title for this page.',
              },
            },
            {
              name: 'layout',
              type: 'blocks',
              label: 'Page Layout Blocks',
              blocks: PAGE_BLOCKS,
              admin: {
                initCollapsed: true,
                isSortable: true,
                description:
                  'Compose the page from reusable blocks. Drag rows to reorder; each block has a unique Anchor ID.',
              },
            },
            {
              type: 'collapsible',
              label: 'Legacy Page Fields (Migration Fallback — Read/Fallback Only)',
              admin: {
                initCollapsed: true,
                description:
                  'Preserved legacy fields used as fallback when Page Layout Blocks is empty. Do not delete until migration is verified.',
              },
              fields: [
                {
                  name: 'badge',
                  type: 'text',
                  label: 'Hero Top Pill Badge',
                  defaultValue: 'LOVIXA COSMETIC',
                },
                {
                  name: 'highlightTitle',
                  type: 'text',
                  label: 'Hero Highlight / Secondary Heading',
                },
                {
                  name: 'subtitle',
                  type: 'textarea',
                  label: 'Hero Subtitle Description',
                },
                {
                  name: 'headerImage',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Hero Banner Image (Media Upload)',
                },
                {
                  name: 'headerImageUrl',
                  type: 'text',
                  label: 'Fallback Hero Banner Image Path',
                },
                {
                  name: 'lastUpdated',
                  type: 'text',
                  label: 'Last Updated Date Note',
                },
                {
                  name: 'aboutStory',
                  type: 'group',
                  label: 'Legacy Our Story & Brand Philosophy Content',
                  fields: [
                    {
                      name: 'editorialPurposeBadge',
                      type: 'text',
                      label: 'Purpose Section Badge',
                      defaultValue: 'OUR PURPOSE',
                    },
                    {
                      name: 'editorialHeading',
                      type: 'text',
                      label: 'Purpose Section Main Headline',
                      defaultValue:
                        'Care that feels thoughtful, gentle, and authentically personal.',
                    },
                    {
                      name: 'editorialText',
                      type: 'textarea',
                      label: 'Purpose Section Editorial Text',
                    },
                    {
                      name: 'storyBadge',
                      type: 'text',
                      label: 'Difference Section Badge',
                      defaultValue: 'THE LOVIXA DIFFERENCE',
                    },
                    {
                      name: 'storyHeading',
                      type: 'text',
                      label: 'Difference Section Headline',
                      defaultValue:
                        'Formulated for real hair and scalp, designed for everyday confidence.',
                    },
                    {
                      name: 'storyParagraph1',
                      type: 'textarea',
                      label: 'Difference Story Paragraph 1',
                    },
                    {
                      name: 'storyParagraph2',
                      type: 'textarea',
                      label: 'Difference Story Paragraph 2',
                    },
                    {
                      name: 'storyImage',
                      type: 'upload',
                      relationTo: 'media',
                      label: 'Difference Story Split Image Upload',
                    },
                    {
                      name: 'storyImageUrl',
                      type: 'text',
                      label: 'Fallback Story Image Path',
                      defaultValue: '/images/about-follower.webp',
                    },
                    {
                      name: 'storyButtonText',
                      type: 'text',
                      label: 'Story Primary Button Text',
                      defaultValue: 'Explore Collection',
                    },
                    {
                      name: 'storyButtonLink',
                      type: 'text',
                      label: 'Story Primary Button Link',
                      defaultValue: '/products',
                    },
                    {
                      name: 'storySecondaryButtonText',
                      type: 'text',
                      label: 'Story Secondary Button Text',
                      defaultValue: 'Get in Touch',
                    },
                    {
                      name: 'storySecondaryButtonLink',
                      type: 'text',
                      label: 'Story Secondary Button Link',
                      defaultValue: '/contact',
                    },
                    {
                      name: 'pillarsBadge',
                      type: 'text',
                      label: 'Pillars & Commitments Section Badge',
                      defaultValue: 'OUR COMMITMENTS',
                    },
                    {
                      name: 'pillarsHeading',
                      type: 'text',
                      label: 'Pillars & Commitments Main Headline',
                      defaultValue: 'What Guides Every Formula',
                    },
                    {
                      name: 'pillarsSubtitle',
                      type: 'textarea',
                      label: 'Pillars & Commitments Subtitle Text',
                      defaultValue:
                        'Honest beauty care based on transparency, botanical integrity, and respectful customer relationships.',
                    },
                    {
                      name: 'brandPillars',
                      type: 'array',
                      label: 'Brand Philosophy Pillars (Cards)',
                      fields: [
                        {
                          name: 'iconType',
                          type: 'select',
                          label: 'Pillar Icon',
                          options: [
                            { label: 'Botanical Leaf', value: 'leaf' },
                            { label: 'Shield & Quality', value: 'shield' },
                            { label: 'Sparkles & Mindful', value: 'sparkles' },
                            { label: 'Heart & Care', value: 'heart' },
                          ],
                          defaultValue: 'leaf',
                        },
                        {
                          name: 'title',
                          type: 'text',
                          required: true,
                          label: 'Pillar Title',
                        },
                        {
                          name: 'desc',
                          type: 'textarea',
                          required: true,
                          label: 'Pillar Description',
                        },
                      ],
                    },
                    {
                      name: 'commitments',
                      type: 'array',
                      label: 'Commitment & Values Cards',
                      fields: [
                        {
                          name: 'title',
                          type: 'text',
                          required: true,
                          label: 'Commitment Title',
                        },
                        {
                          name: 'desc',
                          type: 'textarea',
                          required: true,
                          label: 'Commitment Description',
                        },
                      ],
                    },
                    {
                      name: 'showcaseImage',
                      type: 'upload',
                      relationTo: 'media',
                      label: 'Full-Width Showcase Banner Image Upload',
                    },
                    {
                      name: 'showcaseImageUrl',
                      type: 'text',
                      label: 'Fallback Full-Width Showcase Banner Image Path',
                      defaultValue: '/images/about-all-products.webp',
                    },
                    {
                      name: 'ctaBadge',
                      type: 'text',
                      label: 'Bottom Support CTA Badge',
                      defaultValue: 'HERE FOR YOU',
                    },
                    {
                      name: 'ctaHeading',
                      type: 'text',
                      label: 'Bottom Support CTA Headline',
                      defaultValue: 'Have a Question About Our Formulations?',
                    },
                    {
                      name: 'ctaSubtitle',
                      type: 'textarea',
                      label: 'Bottom Support CTA Subtitle Text',
                      defaultValue:
                        'Our customer concierge team is available to assist you with product details, order inquiries, and care recommendations.',
                    },
                    {
                      name: 'ctaButtonText',
                      type: 'text',
                      label: 'Bottom Support CTA Button Text',
                      defaultValue: 'Contact Concierge',
                    },
                    {
                      name: 'ctaButtonLink',
                      type: 'text',
                      label: 'Bottom Support CTA Button Link',
                      defaultValue: '/contact',
                    },
                  ],
                },
                {
                  name: 'sections',
                  type: 'array',
                  label: 'Legacy Structured Policy Sections',
                  fields: [
                    {
                      name: 'heading',
                      type: 'text',
                      required: true,
                      label: 'Section Heading',
                    },
                    {
                      name: 'content',
                      type: 'textarea',
                      required: true,
                      label: 'Section Content Text',
                    },
                  ],
                },
                {
                  name: 'content',
                  type: 'richText',
                  label: 'Legacy WYSIWYG Rich Text Content',
                },
                {
                  name: 'contactInfo',
                  type: 'group',
                  label: 'Legacy Contact Information & Business Details',
                  fields: [
                    {
                      name: 'phone',
                      type: 'text',
                      label: 'Customer Care Phone',
                      defaultValue: '+91 97124 60509',
                    },
                    {
                      name: 'supportHours',
                      type: 'text',
                      label: 'Customer Care Working Hours',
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
                      label: 'Email Note',
                      defaultValue: 'Dedicated support within 24 business hours',
                    },
                    {
                      name: 'address',
                      type: 'textarea',
                      label: 'Office & Registered Address',
                      defaultValue:
                        'Yogi Chowk Rd, Jai Bhawani Society, Punagam, Varachha, Surat, Gujarat 395011',
                    },
                    {
                      name: 'whatsappNumber',
                      type: 'text',
                      label: 'WhatsApp Chat Number',
                      defaultValue: '919712460509',
                    },
                    {
                      name: 'introSubtitle',
                      type: 'textarea',
                      label: 'Contact Form Intro Text',
                      defaultValue:
                        'Fill the form below and one of our concierge team members will respond within 24 business hours to assist you with your routine or order inquiries.',
                    },
                    {
                      name: 'socialLinks',
                      type: 'array',
                      label: 'Social Media Profiles',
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
                        {
                          name: 'url',
                          type: 'text',
                          required: true,
                          label: 'Profile URL',
                        },
                      ],
                    },
                  ],
                },
                {
                  name: 'faqItems',
                  type: 'array',
                  label: 'Legacy Frequently Asked Questions',
                  fields: [
                    {
                      name: 'question',
                      type: 'text',
                      required: true,
                      label: 'Question',
                    },
                    {
                      name: 'answer',
                      type: 'textarea',
                      required: true,
                      label: 'Answer',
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
            },
          ],
        },
        {
          label: 'Settings',
          description: 'URL slug, visibility toggle, and legacy SEO fallback fields.',
          fields: [
            {
              name: 'slug',
              type: 'text',
              required: true,
              unique: true,
              label: 'Page Slug (URL Path)',
              validate: (async (value, options) => {
                const trimmed = typeof value === 'string' ? value.trim() : ''
                let existingDocSlug: string | null = null
                if (options?.id && options?.req?.payload && options?.operation === 'update') {
                  try {
                    const existing = await options.req.payload.findByID({
                      collection: 'pages',
                      id: options.id,
                      depth: 0,
                      overrideAccess: true,
                    })
                    existingDocSlug =
                      existing && typeof (existing as { slug?: unknown }).slug === 'string'
                        ? ((existing as { slug: string }).slug || '').trim()
                        : null
                  } catch {
                    existingDocSlug = null
                  }
                }
                const allowArchiveCreate =
                  options?.operation === 'create' &&
                  options?.req?.context?.allowArchivePageSeed === true &&
                  (trimmed === 'products' || trimmed === 'blog')

                return validatePageSlug(trimmed, {
                  id: allowArchiveCreate ? 'archive-seed' : options?.id,
                  operation: allowArchiveCreate ? 'update' : options?.operation,
                  previousValue: options?.previousValue,
                  existingDocSlug: allowArchiveCreate ? trimmed : existingDocSlug,
                })
              }) as TextFieldSingleValidation,
              admin: {
                placeholder: 'e.g. botanical-ritual-guide',
                description:
                  'URL-safe unique path. Auto-generated from title when blank on create. Reserved slugs (about, contact, faq, products, blog, cart, checkout, account, login, register, admin, api) cannot be used for new pages.',
              },
            },
            {
              name: 'isPublished',
              type: 'checkbox',
              label: 'Published Live on Website',
              defaultValue: true,
              index: true,
              admin: {
                description:
                  'Must be enabled (along with Status: Published) for the page to appear on the public storefront. Warning: unpublishing or saving a core page (About, Contact, FAQ, Policies) as Draft makes its live route return HTTP 404.',
              },
            },
            {
              type: 'collapsible',
              label: 'Legacy SEO Overrides (Fallback for SEO Plugin Tab)',
              admin: {
                initCollapsed: true,
                description:
                  'Preserved legacy SEO fields. New edits should prefer the SEO tab.',
              },
              fields: [
                {
                  name: 'seo',
                  type: 'group',
                  label: 'Search Engine Optimization (Legacy)',
                  fields: [
                    {
                      name: 'metaTitle',
                      type: 'text',
                      label: 'Meta Title (<= 60 chars)',
                      validate: (val: unknown) => validateSeoTitleLength(val),
                      admin: { description: 'Recommended <= 60 characters and distinct from the hero H1.' },
                    },
                    {
                      name: 'metaDescription',
                      type: 'textarea',
                      label: 'Meta Description (<= 155 chars)',
                      validate: (val: unknown) => validateSeoDescriptionLength(val),
                      admin: { description: 'Recommended <= 155 characters.' },
                    },
                    { name: 'focusKeywords', type: 'text', label: 'Target Focus Keywords' },
                    { name: 'canonicalUrl', type: 'text', label: 'Canonical URL' },
                    {
                      name: 'ogImage',
                      type: 'upload',
                      relationTo: 'media',
                      label: 'Open Graph Social Image',
                    },
                    {
                      name: 'noIndex',
                      type: 'checkbox',
                      label: 'Disallow Indexing (noindex)',
                      defaultValue: false,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
