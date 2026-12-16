export interface UiCopyData {
  cart: {
    breadcrumbLabel: string
    badge: string
    title: string
    highlightTitle: string
    subtitle: string
    emptyTitle: string
    emptyDescription: string
    emptyCtaLabel: string
  }
  cartDrawer: {
    heading: string
    emptyTitle: string
    emptyDescription: string
    emptyCtaLabel: string
  }
  wishlist: {
    breadcrumbLabel: string
    badge: string
    title: string
    highlightTitle: string
    subtitle: string
    emptyTitle: string
    emptyDescription: string
    emptyCtaLabel: string
  }
  login: {
    eyebrow: string
    heading: string
    subtitle: string
  }
  register: {
    eyebrow: string
    heading: string
    subtitle: string
  }
  account: {
    breadcrumbLabel: string
    loggedOutBadge: string
    loggedOutTitle: string
    loggedOutHighlightTitle: string
    loggedOutSubtitle: string
    loggedOutPromptTitle: string
    loggedOutPromptDescription: string
    loggedInBadge: string
    loggedInTitlePrefix: string
    loggedInHighlightTitle: string
    loggedInSubtitle: string
    emptyOrdersTitle: string
    emptyOrdersDescription: string
    emptyOrdersCtaLabel: string
  }
  checkout: {
    badge: string
    heading: string
    subtitle: string
    loginPromptTitle: string
    loginPromptDescription: string
    paymentHeading: string
    paymentMethodTitle: string
    paymentMethodBadge: string
    paymentMethodDescription: string
    ctaButtonLabel: string
    privacyNotice: string
    highlight1: string
    highlight2: string
    highlight3: string
  }
}

export const DEFAULT_UI_COPY: UiCopyData = {
  cart: {
    breadcrumbLabel: 'Shopping Bag',
    badge: 'LOVIXA COSMETIC',
    title: 'Your Shopping Bag,',
    highlightTitle: 'Review Essentials & Checkout',
    subtitle:
      'Carefully prepared botanical formulations designed for your everyday hair and scalp care.',
    emptyTitle: 'Your shopping bag is currently empty',
    emptyDescription:
      "Explore LOVIXA's botanical-rich hair and scalp essentials and begin your daily self-care ritual.",
    emptyCtaLabel: 'Explore Collection',
  },
  cartDrawer: {
    heading: 'Shopping Bag',
    emptyTitle: 'Your shopping bag is empty',
    emptyDescription: 'Explore our collection of thoughtful botanical haircare essentials.',
    emptyCtaLabel: 'Explore Products',
  },
  wishlist: {
    breadcrumbLabel: 'Wishlist',
    badge: 'SAVED FORMULATIONS',
    title: 'Your Saved Essentials,',
    highlightTitle: 'Everyday Beauty Favorites',
    subtitle: 'Keep your favorite botanical essentials handy and ready to add to your daily routine.',
    emptyTitle: 'Your wishlist is currently empty',
    emptyDescription:
      'Save your favorite LOVIXA formulations here to revisit and craft your personal self-care ritual.',
    emptyCtaLabel: 'Explore Collection',
  },
  login: {
    eyebrow: 'LOVIXA COSMETIC',
    heading: 'Customer Sign In',
    subtitle: 'Access your orders, track parcels & saved rituals',
  },
  register: {
    eyebrow: 'LOVIXA COSMETIC',
    heading: 'Create Account',
    subtitle: 'Track orders, save rituals & enjoy member perks',
  },
  account: {
    breadcrumbLabel: 'Customer Account',
    loggedOutBadge: 'LOVIXA PORTAL',
    loggedOutTitle: 'Customer Account,',
    loggedOutHighlightTitle: 'Sign In to Continue',
    loggedOutSubtitle:
      'Access your order history, carrier tracking, itemized receipts, and saved addresses.',
    loggedOutPromptTitle: 'Sign In to Your Account',
    loggedOutPromptDescription:
      'Please sign in or register to access your order history, carrier tracking, itemized receipts, and saved addresses.',
    loggedInBadge: 'WELCOME BACK',
    loggedInTitlePrefix: 'Hello,',
    loggedInHighlightTitle: 'Manage Orders & Account',
    loggedInSubtitle:
      'Track your shipments in real-time, view GST invoices, and manage saved shipping addresses.',
    emptyOrdersTitle: 'No Orders Found',
    emptyOrdersDescription:
      "You haven't placed any orders with this account yet. When you complete checkout, your real orders and downloadable receipts will appear right here.",
    emptyOrdersCtaLabel: 'Browse Products',
  },
  checkout: {
    badge: 'WhatsApp Direct Checkout',
    heading: 'Order on WhatsApp & Manual Payment',
    subtitle:
      'No online card gateway required. Review items, enter delivery address, and send order to our official WhatsApp team.',
    loginPromptTitle: 'Account Login Required',
    loginPromptDescription:
      'Please log in or register to complete your order and receive live order updates.',
    paymentHeading: 'Payment Method',
    paymentMethodTitle: 'Manual UPI / Bank Transfer',
    paymentMethodBadge: 'Zero Gateway Fees',
    paymentMethodDescription:
      'You will not be asked to enter card details or PIN online. After sending your order on WhatsApp, our concierge team will verify stock and share our verified business UPI ID / QR code for payment.',
    ctaButtonLabel: 'Place Order on WhatsApp',
    privacyNotice:
      'Protected by 256-bit SSL encryption. We will never ask for your UPI PIN or banking passwords.',
    highlight1: 'Botanical-Rich & Ayurvedic-Inspired Formulations',
    highlight2: 'Dispatched in 24 hours with tracking',
    highlight3: 'Dedicated LOVIXA Concierge on WhatsApp',
  },
}

function pickStr(val: unknown, fallback: string): string {
  return typeof val === 'string' && val.trim() ? val.trim() : fallback
}

export function normalizeUiCopy(raw: Record<string, any> | null | undefined): UiCopyData {
  const doc = raw || {}
  const c = doc.cart || {}
  const cd = doc.cartDrawer || {}
  const w = doc.wishlist || {}
  const l = doc.login || {}
  const r = doc.register || {}
  const a = doc.account || {}
  const chk = doc.checkout || {}

  return {
    cart: {
      breadcrumbLabel: pickStr(c.breadcrumbLabel, DEFAULT_UI_COPY.cart.breadcrumbLabel),
      badge: pickStr(c.badge, DEFAULT_UI_COPY.cart.badge),
      title: pickStr(c.title, DEFAULT_UI_COPY.cart.title),
      highlightTitle: pickStr(c.highlightTitle, DEFAULT_UI_COPY.cart.highlightTitle),
      subtitle: pickStr(c.subtitle, DEFAULT_UI_COPY.cart.subtitle),
      emptyTitle: pickStr(c.emptyTitle, DEFAULT_UI_COPY.cart.emptyTitle),
      emptyDescription: pickStr(c.emptyDescription, DEFAULT_UI_COPY.cart.emptyDescription),
      emptyCtaLabel: pickStr(c.emptyCtaLabel, DEFAULT_UI_COPY.cart.emptyCtaLabel),
    },
    cartDrawer: {
      heading: pickStr(cd.heading, DEFAULT_UI_COPY.cartDrawer.heading),
      emptyTitle: pickStr(cd.emptyTitle, DEFAULT_UI_COPY.cartDrawer.emptyTitle),
      emptyDescription: pickStr(cd.emptyDescription, DEFAULT_UI_COPY.cartDrawer.emptyDescription),
      emptyCtaLabel: pickStr(cd.emptyCtaLabel, DEFAULT_UI_COPY.cartDrawer.emptyCtaLabel),
    },
    wishlist: {
      breadcrumbLabel: pickStr(w.breadcrumbLabel, DEFAULT_UI_COPY.wishlist.breadcrumbLabel),
      badge: pickStr(w.badge, DEFAULT_UI_COPY.wishlist.badge),
      title: pickStr(w.title, DEFAULT_UI_COPY.wishlist.title),
      highlightTitle: pickStr(w.highlightTitle, DEFAULT_UI_COPY.wishlist.highlightTitle),
      subtitle: pickStr(w.subtitle, DEFAULT_UI_COPY.wishlist.subtitle),
      emptyTitle: pickStr(w.emptyTitle, DEFAULT_UI_COPY.wishlist.emptyTitle),
      emptyDescription: pickStr(w.emptyDescription, DEFAULT_UI_COPY.wishlist.emptyDescription),
      emptyCtaLabel: pickStr(w.emptyCtaLabel, DEFAULT_UI_COPY.wishlist.emptyCtaLabel),
    },
    login: {
      eyebrow: pickStr(l.eyebrow, DEFAULT_UI_COPY.login.eyebrow),
      heading: pickStr(l.heading, DEFAULT_UI_COPY.login.heading),
      subtitle: pickStr(l.subtitle, DEFAULT_UI_COPY.login.subtitle),
    },
    register: {
      eyebrow: pickStr(r.eyebrow, DEFAULT_UI_COPY.register.eyebrow),
      heading: pickStr(r.heading, DEFAULT_UI_COPY.register.heading),
      subtitle: pickStr(r.subtitle, DEFAULT_UI_COPY.register.subtitle),
    },
    account: {
      breadcrumbLabel: pickStr(a.breadcrumbLabel, DEFAULT_UI_COPY.account.breadcrumbLabel),
      loggedOutBadge: pickStr(a.loggedOutBadge, DEFAULT_UI_COPY.account.loggedOutBadge),
      loggedOutTitle: pickStr(a.loggedOutTitle, DEFAULT_UI_COPY.account.loggedOutTitle),
      loggedOutHighlightTitle: pickStr(
        a.loggedOutHighlightTitle,
        DEFAULT_UI_COPY.account.loggedOutHighlightTitle,
      ),
      loggedOutSubtitle: pickStr(a.loggedOutSubtitle, DEFAULT_UI_COPY.account.loggedOutSubtitle),
      loggedOutPromptTitle: pickStr(
        a.loggedOutPromptTitle,
        DEFAULT_UI_COPY.account.loggedOutPromptTitle,
      ),
      loggedOutPromptDescription: pickStr(
        a.loggedOutPromptDescription,
        DEFAULT_UI_COPY.account.loggedOutPromptDescription,
      ),
      loggedInBadge: pickStr(a.loggedInBadge, DEFAULT_UI_COPY.account.loggedInBadge),
      loggedInTitlePrefix: pickStr(
        a.loggedInTitlePrefix,
        DEFAULT_UI_COPY.account.loggedInTitlePrefix,
      ),
      loggedInHighlightTitle: pickStr(
        a.loggedInHighlightTitle,
        DEFAULT_UI_COPY.account.loggedInHighlightTitle,
      ),
      loggedInSubtitle: pickStr(a.loggedInSubtitle, DEFAULT_UI_COPY.account.loggedInSubtitle),
      emptyOrdersTitle: pickStr(a.emptyOrdersTitle, DEFAULT_UI_COPY.account.emptyOrdersTitle),
      emptyOrdersDescription: pickStr(
        a.emptyOrdersDescription,
        DEFAULT_UI_COPY.account.emptyOrdersDescription,
      ),
      emptyOrdersCtaLabel: pickStr(
        a.emptyOrdersCtaLabel,
        DEFAULT_UI_COPY.account.emptyOrdersCtaLabel,
      ),
    },
    checkout: {
      badge: pickStr(chk.badge, DEFAULT_UI_COPY.checkout.badge),
      heading: pickStr(chk.heading, DEFAULT_UI_COPY.checkout.heading),
      subtitle: pickStr(chk.subtitle, DEFAULT_UI_COPY.checkout.subtitle),
      loginPromptTitle: pickStr(chk.loginPromptTitle, DEFAULT_UI_COPY.checkout.loginPromptTitle),
      loginPromptDescription: pickStr(
        chk.loginPromptDescription,
        DEFAULT_UI_COPY.checkout.loginPromptDescription,
      ),
      paymentHeading: pickStr(chk.paymentHeading, DEFAULT_UI_COPY.checkout.paymentHeading),
      paymentMethodTitle: pickStr(
        chk.paymentMethodTitle,
        DEFAULT_UI_COPY.checkout.paymentMethodTitle,
      ),
      paymentMethodBadge: pickStr(
        chk.paymentMethodBadge,
        DEFAULT_UI_COPY.checkout.paymentMethodBadge,
      ),
      paymentMethodDescription: pickStr(
        chk.paymentMethodDescription,
        DEFAULT_UI_COPY.checkout.paymentMethodDescription,
      ),
      ctaButtonLabel: pickStr(chk.ctaButtonLabel, DEFAULT_UI_COPY.checkout.ctaButtonLabel),
      privacyNotice: pickStr(chk.privacyNotice, DEFAULT_UI_COPY.checkout.privacyNotice),
      highlight1: pickStr(chk.highlight1, DEFAULT_UI_COPY.checkout.highlight1),
      highlight2: pickStr(chk.highlight2, DEFAULT_UI_COPY.checkout.highlight2),
      highlight3: pickStr(chk.highlight3, DEFAULT_UI_COPY.checkout.highlight3),
    },
  }
}
