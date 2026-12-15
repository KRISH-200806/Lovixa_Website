export type AnnouncementIconType = 'tag' | 'truck' | 'sparkles' | 'shield'

export interface LayoutAnnouncementMessage {
  iconType: AnnouncementIconType
  text: string
  highlight?: string
  link: string
}

export interface LayoutAnnouncementBarData {
  enabled: boolean
  messages: LayoutAnnouncementMessage[]
  backgroundColor: string
  textColor: string
  borderColor: string
}

export interface LayoutNavChild {
  label: string
  link: string
  badge?: string
}

export interface LayoutNavItem {
  label: string
  mobileLabel?: string
  link: string
  badge?: string
  showOnDesktop: boolean
  showOnMobile: boolean
  highlight: boolean
  children: LayoutNavChild[]
}

export interface LayoutSearchProduct {
  id: string
  title: string
  slug: string
  price: number
  category: string
  image: string
}

export interface LayoutHeaderData {
  navItems: LayoutNavItem[]
  ctaButton: {
    enabled: boolean
    label: string
    link: string
  }
  searchSettings: {
    searchPlaceholder: string
    quickSearchChips: string[]
    featuredSearchProducts: LayoutSearchProduct[]
  }
}

export interface LayoutLinkItem {
  label: string
  link: string
}

export interface LayoutAccountLink {
  label: string
  action: 'route' | 'account' | 'orders' | 'addresses' | 'cart'
  link?: string
}

export type FooterTrustIconType = 'shipping' | 'return' | 'whatsapp'
export interface LayoutTrustBadge {
  iconType: FooterTrustIconType
  label: string
}

export type PolicyIconType = 'shipping' | 'return' | 'terms' | 'privacy' | 'faq' | 'contact'
export interface LayoutPolicyLink {
  label: string
  link: string
  iconType: PolicyIconType
}

export interface LayoutFooterData {
  logoUrl: string
  logoAlt: string
  tagline: string
  copyright: string
  usefulLinksHeading: string
  usefulLinks: LayoutLinkItem[]
  categoriesHeading: string
  topCategories: LayoutLinkItem[]
  accountHeading: string
  accountLinks: LayoutAccountLink[]
  socialHeading: string
  trustBadges: LayoutTrustBadge[]
  showPaymentBadges: boolean
  policyNavHeading: string
  policyLinks: LayoutPolicyLink[]
}

export const DEFAULT_ANNOUNCEMENT_BAR: LayoutAnnouncementBarData = {
  enabled: true,
  backgroundColor: '#6B2D5C',
  textColor: '#FFFFFF',
  borderColor: '#562349',
  messages: [
    {
      iconType: 'tag',
      text: 'CONNECT ON WHATSAPP FOR EXCLUSIVE VIP OFFERS & PERSONAL VOUCHERS',
      link: 'https://wa.me/919712460509?text=Hello%20Lovixa%2C%20I%20would%20like%20to%20receive%20an%20exclusive%20VIP%20discount%20code',
    },
    {
      iconType: 'truck',
      text: 'EXPRESS PAN-INDIA DELIVERY WITH REAL-TIME TRACKING',
      link: '/shipping-policy',
    },
    {
      iconType: 'sparkles',
      text: '100% AYURVEDIC COLD-PRESSED BOTANICAL HAIR CARE',
      link: '/#why-choose',
    },
    {
      iconType: 'shield',
      text: 'DERMATOLOGICALLY TESTED • ZERO HARSH SULFATES • CRUELTY-FREE',
      link: '/#why-choose',
    },
  ],
}

export const DEFAULT_HEADER_SEARCH_PRODUCTS: LayoutSearchProduct[] = [
  {
    id: 'prod_shampoo',
    title: 'LOVIXA Shampoo',
    slug: 'lovixa-shampoo',
    price: 299,
    category: 'Everyday Cleansing',
    image: '/images/lovixa-shampoo.jpg',
  },
  {
    id: 'prod_oil',
    title: 'LOVIXA Hair Oil',
    slug: 'lovixa-hair-oil',
    price: 299,
    category: 'Hair Nourishment',
    image: '/images/lovixa-hairoil.jpg',
  },
  {
    id: 'prod_duo',
    title: 'LOVIXA Hair Care Duo',
    slug: 'lovixa-hair-care-duo',
    price: 549,
    category: 'Complete Ritual Duo',
    image: '/images/lovixa-duo.jpg',
  },
]

export const DEFAULT_HEADER: LayoutHeaderData = {
  navItems: [
    { label: 'Home', link: '/', showOnDesktop: true, showOnMobile: true, highlight: false, children: [] },
    { label: 'Shop All', link: '/products', showOnDesktop: true, showOnMobile: true, highlight: false, children: [] },
    { label: 'Hair Care', link: '/#collection', showOnDesktop: true, showOnMobile: true, highlight: false, children: [] },
    { label: 'Our Story', link: '/about', showOnDesktop: true, showOnMobile: true, highlight: false, children: [] },
    {
      label: 'Journal',
      mobileLabel: 'Journal & Guides',
      link: '/blog',
      showOnDesktop: true,
      showOnMobile: true,
      highlight: false,
      children: [],
    },
    { label: 'Contact Us', link: '/contact', showOnDesktop: true, showOnMobile: true, highlight: true, children: [] },
  ],
  ctaButton: {
    enabled: false,
    label: 'Shop Collection',
    link: '/products',
  },
  searchSettings: {
    searchPlaceholder: 'Search botanical shampoo, hair oil, hair ritual...',
    quickSearchChips: ['LOVIXA Shampoo', 'LOVIXA Hair Oil', 'Hair Care Duo', 'All Products'],
    featuredSearchProducts: [],
  },
}

export const DEFAULT_SOCIAL_LINKS = [
  { platform: 'facebook', url: 'https://www.facebook.com/p/Lovixa-Harbel-Care-61574511437687/', label: 'Facebook' },
  { platform: 'instagram', url: 'https://www.instagram.com/lovixa_cosmetic', label: 'Instagram' },
  { platform: 'youtube', url: 'https://youtube.com/@lovixacosmetic', label: 'YouTube' },
]

export const DEFAULT_POLICY_LINKS: LayoutPolicyLink[] = [
  { label: 'Shipping Policy', link: '/shipping-policy', iconType: 'shipping' },
  { label: 'Return & Refund', link: '/return-refund-policy', iconType: 'return' },
  { label: 'Terms of Service', link: '/terms-conditions', iconType: 'terms' },
  { label: 'Privacy Policy', link: '/privacy-policy', iconType: 'privacy' },
  { label: 'FAQs & Guidance', link: '/faq', iconType: 'faq' },
  { label: 'Contact Concierge', link: '/contact', iconType: 'contact' },
]

export const DEFAULT_FOOTER: LayoutFooterData = {
  logoUrl: '/images/lovixa-logo-white.webp',
  logoAlt: 'LOVIXA COSMETIC',
  tagline: 'Get exclusive offers and updates from Lovixa',
  copyright: '© 2026 LOVIXA COSMETIC. All rights reserved.',
  usefulLinksHeading: 'Useful Links',
  usefulLinks: [
    { label: 'Our Story', link: '/about' },
    { label: 'Hair Wellness Journal', link: '/blog' },
    { label: 'Return & Refund Policy', link: '/return-refund-policy' },
    { label: 'Terms & Conditions', link: '/terms-conditions' },
    { label: 'Privacy Policy', link: '/privacy-policy' },
    { label: 'Shipping Policy', link: '/shipping-policy' },
    { label: 'Contact Us', link: '/contact' },
    { label: 'FAQs & Guidance', link: '/faq' },
  ],
  categoriesHeading: 'Top Categories',
  topCategories: [
    { label: 'Everyday Hair Care', link: '/collections/hair-care' },
    { label: 'Refreshing Shampoos', link: '/collections/shampoo' },
    { label: 'Nourishing Hair Oils', link: '/collections/hair-oil' },
    { label: 'Hair Care Ritual Combos', link: '/collections/bundles' },
    { label: 'Hair Fall & Breakage', link: '/products?concern=hair-fall' },
    { label: 'Dandruff & Scalp Flakes', link: '/products?concern=dandruff' },
    { label: 'Dry & Frizzy Hair', link: '/products?concern=frizzy' },
    { label: 'Damaged & Split Ends', link: '/products?concern=split-ends' },
    { label: 'All Botanical Essentials', link: '/products' },
  ],
  accountHeading: 'My Account',
  accountLinks: [
    { label: 'Account', action: 'account' },
    { label: 'Orders', action: 'orders' },
    { label: 'Addresses', action: 'addresses' },
    { label: 'My Cart', action: 'cart' },
    { label: 'Wishlist', action: 'route', link: '/wishlist' },
  ],
  socialHeading: 'Follow Our Beauty Journey',
  trustBadges: [
    { iconType: 'shipping', label: 'Fast Delivery' },
    { iconType: 'return', label: 'Easy Return' },
    { iconType: 'whatsapp', label: 'WhatsApp Verified' },
  ],
  showPaymentBadges: true,
  policyNavHeading: 'Explore Customer Policies & Guidance',
  policyLinks: DEFAULT_POLICY_LINKS,
}
