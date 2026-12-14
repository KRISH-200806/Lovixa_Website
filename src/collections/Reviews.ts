import type { CollectionConfig } from 'payload'

export const Reviews: CollectionConfig = {
  slug: 'reviews',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'product', 'rating', 'status', 'isVerifiedBuyer', 'createdAt'],
    group: 'Catalog',
  },
  access: {
    read: () => true,
    create: () => true,
    update: ({ req: { user } }) => Boolean(user && user.role !== 'customer'),
    delete: ({ req: { user } }) => Boolean(user && user.role === 'admin'),
  },
  hooks: {
    afterChange: [
      async () => {
        try {
          const { clearStorefrontCache } = await import('@/lib/cms/products')
          clearStorefrontCache()
        } catch {}
        try {
          const { revalidatePath, revalidateTag } = await import('next/cache')
          revalidateTag('cms-storefront')
          revalidatePath('/')
          revalidatePath('/products')
        } catch {}
      },
    ],
    afterDelete: [
      async () => {
        try {
          const { clearStorefrontCache } = await import('@/lib/cms/products')
          clearStorefrontCache()
        } catch {}
        try {
          const { revalidatePath, revalidateTag } = await import('next/cache')
          revalidateTag('cms-storefront')
          revalidatePath('/')
          revalidatePath('/products')
        } catch {}
      },
    ],
  },
  fields: [
    {
      name: 'product',
      type: 'relationship',
      relationTo: 'products',
      required: true,
    },
    {
      name: 'authorName',
      type: 'text',
      required: true,
    },
    {
      name: 'authorEmail',
      type: 'email',
      required: true,
    },
    {
      name: 'rating',
      type: 'number',
      required: true,
      min: 1,
      max: 5,
    },
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'comment',
      type: 'textarea',
      required: true,
    },
    {
      name: 'isVerifiedBuyer',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'approved',
      options: [
        { label: 'Pending Approval', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Rejected', value: 'rejected' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
  ],
}
