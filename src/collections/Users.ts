import type { CollectionConfig } from 'payload'
import { isAdmin, isOwner, isUserAdmin, isUserAdminOrEditor, publicCreate, type UserWithRole } from '@/access/cms'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'role'],
    group: 'Admin',
  },
  access: {
    admin: ({ req: { user } }) => isUserAdminOrEditor(user as UserWithRole),
    read: isOwner('id', ['admin', 'staff']),
    create: publicCreate, // Allowed for customer registration; `role` field is admin-only
    update: isOwner('id', ['admin']),
    delete: isAdmin,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
    },
    {
      name: 'role',
      type: 'select',
      defaultValue: 'customer',
      required: true,
      options: [
        { label: 'Administrator', value: 'admin' },
        { label: 'Staff / Store Manager', value: 'staff' },
        { label: 'Editor', value: 'editor' },
        { label: 'Customer', value: 'customer' },
      ],
      access: {
        create: ({ req: { user } }) => isUserAdmin(user as UserWithRole),
        update: ({ req: { user } }) => isUserAdmin(user as UserWithRole),
      },
    },
    {
      name: 'phone',
      type: 'text',
    },
    {
      name: 'savedAddresses',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', defaultValue: 'Home' },
        { name: 'addressLine1', type: 'text', required: true },
        { name: 'addressLine2', type: 'text' },
        { name: 'city', type: 'text', required: true },
        { name: 'state', type: 'text', required: true },
        { name: 'postalCode', type: 'text', required: true },
        { name: 'country', type: 'text', required: true, defaultValue: 'IN' },
        { name: 'isDefault', type: 'checkbox', defaultValue: false },
      ],
    },
    {
      name: 'wishlist',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
    },
  ],
}
