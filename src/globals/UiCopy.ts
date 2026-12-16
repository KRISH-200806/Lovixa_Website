import type { GlobalConfig } from 'payload'
import { isAdminOrEditor } from '@/access/cms'
import { globalTag } from '@/lib/cms/cache-tags'
import { DEFAULT_UI_COPY } from '@/lib/cms/ui-copy-defaults'

export const UiCopy: GlobalConfig = {
  slug: 'ui-copy',
  label: 'UI Copy & Empty States',
  admin: {
    group: 'Website Content',
    description:
      'Editable page banner titles, subtitles, and empty-state copy for Cart, Wishlist, Sign In, Registration, and Customer Account.',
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
          revalidatePath('/', 'layout')
          revalidatePath('/cart')
          revalidatePath('/wishlist')
          revalidatePath('/login')
          revalidatePath('/register')
          revalidatePath('/account')
          revalidatePath('/checkout')
          revalidateTag('ui-copy')
          revalidateTag(globalTag('ui-copy'))
          revalidateTag('cms-storefront')
        } catch {}
        return doc
      },
    ],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Cart & Drawer',
          fields: [
            {
              name: 'cart',
              type: 'group',
              label: 'Shopping Bag Page (/cart)',
              fields: [
                {
                  name: 'breadcrumbLabel',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.cart.breadcrumbLabel,
                },
                { name: 'badge', type: 'text', defaultValue: DEFAULT_UI_COPY.cart.badge },
                { name: 'title', type: 'text', defaultValue: DEFAULT_UI_COPY.cart.title },
                {
                  name: 'highlightTitle',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.cart.highlightTitle,
                },
                {
                  name: 'subtitle',
                  type: 'textarea',
                  defaultValue: DEFAULT_UI_COPY.cart.subtitle,
                },
                {
                  name: 'emptyTitle',
                  type: 'text',
                  label: 'Empty Bag Heading',
                  defaultValue: DEFAULT_UI_COPY.cart.emptyTitle,
                },
                {
                  name: 'emptyDescription',
                  type: 'textarea',
                  label: 'Empty Bag Description',
                  defaultValue: DEFAULT_UI_COPY.cart.emptyDescription,
                },
                {
                  name: 'emptyCtaLabel',
                  type: 'text',
                  label: 'Empty Bag Button Label',
                  defaultValue: DEFAULT_UI_COPY.cart.emptyCtaLabel,
                },
              ],
            },
            {
              name: 'cartDrawer',
              type: 'group',
              label: 'Slide-Out Shopping Bag Drawer',
              fields: [
                {
                  name: 'heading',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.cartDrawer.heading,
                },
                {
                  name: 'emptyTitle',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.cartDrawer.emptyTitle,
                },
                {
                  name: 'emptyDescription',
                  type: 'textarea',
                  defaultValue: DEFAULT_UI_COPY.cartDrawer.emptyDescription,
                },
                {
                  name: 'emptyCtaLabel',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.cartDrawer.emptyCtaLabel,
                },
              ],
            },
          ],
        },
        {
          label: 'Wishlist',
          fields: [
            {
              name: 'wishlist',
              type: 'group',
              label: 'Wishlist Page (/wishlist)',
              fields: [
                {
                  name: 'breadcrumbLabel',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.wishlist.breadcrumbLabel,
                },
                { name: 'badge', type: 'text', defaultValue: DEFAULT_UI_COPY.wishlist.badge },
                { name: 'title', type: 'text', defaultValue: DEFAULT_UI_COPY.wishlist.title },
                {
                  name: 'highlightTitle',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.wishlist.highlightTitle,
                },
                {
                  name: 'subtitle',
                  type: 'textarea',
                  defaultValue: DEFAULT_UI_COPY.wishlist.subtitle,
                },
                {
                  name: 'emptyTitle',
                  type: 'text',
                  label: 'Empty Wishlist Heading',
                  defaultValue: DEFAULT_UI_COPY.wishlist.emptyTitle,
                },
                {
                  name: 'emptyDescription',
                  type: 'textarea',
                  label: 'Empty Wishlist Description',
                  defaultValue: DEFAULT_UI_COPY.wishlist.emptyDescription,
                },
                {
                  name: 'emptyCtaLabel',
                  type: 'text',
                  label: 'Empty Wishlist Button Label',
                  defaultValue: DEFAULT_UI_COPY.wishlist.emptyCtaLabel,
                },
              ],
            },
          ],
        },
        {
          label: 'Login & Register',
          fields: [
            {
              name: 'login',
              type: 'group',
              label: 'Sign In Page (/login)',
              fields: [
                { name: 'eyebrow', type: 'text', defaultValue: DEFAULT_UI_COPY.login.eyebrow },
                { name: 'heading', type: 'text', defaultValue: DEFAULT_UI_COPY.login.heading },
                { name: 'subtitle', type: 'text', defaultValue: DEFAULT_UI_COPY.login.subtitle },
              ],
            },
            {
              name: 'register',
              type: 'group',
              label: 'Register Page (/register)',
              fields: [
                { name: 'eyebrow', type: 'text', defaultValue: DEFAULT_UI_COPY.register.eyebrow },
                { name: 'heading', type: 'text', defaultValue: DEFAULT_UI_COPY.register.heading },
                { name: 'subtitle', type: 'text', defaultValue: DEFAULT_UI_COPY.register.subtitle },
              ],
            },
          ],
        },
        {
          label: 'Customer Account',
          fields: [
            {
              name: 'account',
              type: 'group',
              label: 'Account Portal (/account)',
              fields: [
                {
                  name: 'breadcrumbLabel',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.account.breadcrumbLabel,
                },
                {
                  name: 'loggedOutBadge',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.account.loggedOutBadge,
                },
                {
                  name: 'loggedOutTitle',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.account.loggedOutTitle,
                },
                {
                  name: 'loggedOutHighlightTitle',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.account.loggedOutHighlightTitle,
                },
                {
                  name: 'loggedOutSubtitle',
                  type: 'textarea',
                  defaultValue: DEFAULT_UI_COPY.account.loggedOutSubtitle,
                },
                {
                  name: 'loggedOutPromptTitle',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.account.loggedOutPromptTitle,
                },
                {
                  name: 'loggedOutPromptDescription',
                  type: 'textarea',
                  defaultValue: DEFAULT_UI_COPY.account.loggedOutPromptDescription,
                },
                {
                  name: 'loggedInBadge',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.account.loggedInBadge,
                },
                {
                  name: 'loggedInTitlePrefix',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.account.loggedInTitlePrefix,
                },
                {
                  name: 'loggedInHighlightTitle',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.account.loggedInHighlightTitle,
                },
                {
                  name: 'loggedInSubtitle',
                  type: 'textarea',
                  defaultValue: DEFAULT_UI_COPY.account.loggedInSubtitle,
                },
                {
                  name: 'emptyOrdersTitle',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.account.emptyOrdersTitle,
                },
                {
                  name: 'emptyOrdersDescription',
                  type: 'textarea',
                  defaultValue: DEFAULT_UI_COPY.account.emptyOrdersDescription,
                },
                {
                  name: 'emptyOrdersCtaLabel',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.account.emptyOrdersCtaLabel,
                },
              ],
            },
          ],
        },
        {
          label: 'Checkout Copy',
          fields: [
            {
              name: 'checkout',
              type: 'group',
              label: 'Checkout Page (/checkout)',
              fields: [
                { name: 'badge', type: 'text', defaultValue: DEFAULT_UI_COPY.checkout.badge },
                { name: 'heading', type: 'text', defaultValue: DEFAULT_UI_COPY.checkout.heading },
                {
                  name: 'subtitle',
                  type: 'textarea',
                  defaultValue: DEFAULT_UI_COPY.checkout.subtitle,
                },
                {
                  name: 'loginPromptTitle',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.checkout.loginPromptTitle,
                },
                {
                  name: 'loginPromptDescription',
                  type: 'textarea',
                  defaultValue: DEFAULT_UI_COPY.checkout.loginPromptDescription,
                },
                {
                  name: 'paymentHeading',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.checkout.paymentHeading,
                },
                {
                  name: 'paymentMethodTitle',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.checkout.paymentMethodTitle,
                },
                {
                  name: 'paymentMethodBadge',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.checkout.paymentMethodBadge,
                },
                {
                  name: 'paymentMethodDescription',
                  type: 'textarea',
                  defaultValue: DEFAULT_UI_COPY.checkout.paymentMethodDescription,
                },
                {
                  name: 'ctaButtonLabel',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.checkout.ctaButtonLabel,
                },
                {
                  name: 'privacyNotice',
                  type: 'textarea',
                  defaultValue: DEFAULT_UI_COPY.checkout.privacyNotice,
                },
                {
                  name: 'highlight1',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.checkout.highlight1,
                },
                {
                  name: 'highlight2',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.checkout.highlight2,
                },
                {
                  name: 'highlight3',
                  type: 'text',
                  defaultValue: DEFAULT_UI_COPY.checkout.highlight3,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
