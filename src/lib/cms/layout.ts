import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import { getPayloadCached } from './get-payload-cached'
import { CMS_CACHE_REVALIDATE_SECONDS, globalTag } from './cache-tags'
import { getMediaUrl } from '@/utils/getMediaUrl'
import { isValidCmsHref } from './validate-link'
import {
  DEFAULT_ANNOUNCEMENT_BAR,
  DEFAULT_HEADER_SEARCH_PRODUCTS,
  DEFAULT_HEADER,
  DEFAULT_SOCIAL_LINKS,
  DEFAULT_POLICY_LINKS,
  DEFAULT_FOOTER,
  type AnnouncementIconType,
  type LayoutAnnouncementMessage,
  type LayoutAnnouncementBarData,
  type LayoutNavChild,
  type LayoutNavItem,
  type LayoutSearchProduct,
  type LayoutHeaderData,
  type LayoutLinkItem,
  type LayoutAccountLink,
  type FooterTrustIconType,
  type LayoutTrustBadge,
  type PolicyIconType,
  type LayoutPolicyLink,
  type LayoutFooterData,
} from './layout-defaults'
import { DEFAULT_UI_COPY, normalizeUiCopy, type UiCopyData } from './ui-copy-defaults'
import {
  DEFAULT_BLOG_SETTINGS,
  normalizeBlogSettings,
  type BlogSettingsData,
} from './blog-settings-defaults'

export {
  DEFAULT_ANNOUNCEMENT_BAR,
  DEFAULT_HEADER_SEARCH_PRODUCTS,
  DEFAULT_HEADER,
  DEFAULT_SOCIAL_LINKS,
  DEFAULT_POLICY_LINKS,
  DEFAULT_FOOTER,
  type AnnouncementIconType,
  type LayoutAnnouncementMessage,
  type LayoutAnnouncementBarData,
  type LayoutNavChild,
  type LayoutNavItem,
  type LayoutSearchProduct,
  type LayoutHeaderData,
  type LayoutLinkItem,
  type LayoutAccountLink,
  type FooterTrustIconType,
  type LayoutTrustBadge,
  type PolicyIconType,
  type LayoutPolicyLink,
  type LayoutFooterData,
}

function safeHref(href: unknown, fallback: string): string {
  return isValidCmsHref(href) ? String(href).trim() : fallback
}

function safeNonEmptyString(val: unknown, fallback: string): string {
  return typeof val === 'string' && val.trim().length > 0 ? val.trim() : fallback
}

/** Normalizes Payload `announcement-bar` global doc with safe storefront defaults. */
export function normalizeAnnouncementBar(doc: any): LayoutAnnouncementBarData {
  if (!doc || typeof doc !== 'object') return DEFAULT_ANNOUNCEMENT_BAR

  const messages: LayoutAnnouncementMessage[] =
    Array.isArray(doc.messages) && doc.messages.length > 0
      ? doc.messages
          .filter((m: any) => m && typeof m.text === 'string' && m.text.trim().length > 0)
          .map((m: any) => ({
            iconType: (['tag', 'truck', 'sparkles', 'shield'].includes(m.iconType) ? m.iconType : 'sparkles') as AnnouncementIconType,
            text: String(m.text).trim(),
            highlight: typeof m.highlight === 'string' && m.highlight.trim() ? m.highlight.trim() : undefined,
            link: safeHref(m.link, '/products'),
          }))
      : DEFAULT_ANNOUNCEMENT_BAR.messages

  return {
    enabled: doc.enabled !== false,
    messages: messages.length > 0 ? messages : DEFAULT_ANNOUNCEMENT_BAR.messages,
    backgroundColor: safeNonEmptyString(doc.backgroundColor, DEFAULT_ANNOUNCEMENT_BAR.backgroundColor),
    textColor: safeNonEmptyString(doc.textColor, DEFAULT_ANNOUNCEMENT_BAR.textColor),
    borderColor: safeNonEmptyString(doc.borderColor, DEFAULT_ANNOUNCEMENT_BAR.borderColor),
  }
}

/** Normalizes Payload `header` global doc with safe navigation and search fallbacks. */
export function normalizeHeader(doc: any): LayoutHeaderData {
  if (!doc || typeof doc !== 'object') return DEFAULT_HEADER

  const rawNav = Array.isArray(doc.navItems) ? doc.navItems : []
  const navItems: LayoutNavItem[] =
    rawNav.length > 0
      ? rawNav
          .filter((item: any) => item && typeof item.label === 'string' && item.label.trim().length > 0)
          .map((item: any) => ({
            label: String(item.label).trim(),
            mobileLabel:
              typeof item.mobileLabel === 'string' && item.mobileLabel.trim().length > 0
                ? item.mobileLabel.trim()
                : undefined,
            link: safeHref(item.link, '/'),
            badge: typeof item.badge === 'string' && item.badge.trim() ? item.badge.trim() : undefined,
            showOnDesktop: item.showOnDesktop !== false,
            showOnMobile: item.showOnMobile !== false,
            highlight: Boolean(item.highlight),
            children: Array.isArray(item.children)
              ? item.children
                  .filter((c: any) => c && typeof c.label === 'string' && c.label.trim().length > 0)
                  .map((c: any) => ({
                    label: String(c.label).trim(),
                    link: safeHref(c.link, '/products'),
                    badge: typeof c.badge === 'string' && c.badge.trim() ? c.badge.trim() : undefined,
                  }))
              : [],
          }))
      : DEFAULT_HEADER.navItems

  const rawChips = Array.isArray(doc.searchSettings?.quickSearchChips)
    ? doc.searchSettings.quickSearchChips
    : []
  const quickSearchChips =
    rawChips.length > 0
      ? rawChips
          .map((c: any) => (typeof c === 'string' ? c.trim() : typeof c?.label === 'string' ? c.label.trim() : ''))
          .filter(Boolean)
      : DEFAULT_HEADER.searchSettings.quickSearchChips

  const rawFeatured = Array.isArray(doc.searchSettings?.featuredSearchProducts)
    ? doc.searchSettings.featuredSearchProducts
    : []
  const featuredSearchProducts: LayoutSearchProduct[] = rawFeatured
    .filter((p: any) => p && typeof p === 'object' && p.slug && p.title)
    .map((p: any) => {
      const firstGalleryImg =
        Array.isArray(p.images) && p.images[0]
          ? getMediaUrl(p.images[0].image, 'thumbnail') || p.images[0].url
          : undefined
      const catName =
        Array.isArray(p.categories) && p.categories[0] && typeof p.categories[0] === 'object'
          ? p.categories[0].name
          : 'Hair Care'
      return {
        id: String(p.id || p.slug),
        title: String(p.title),
        slug: String(p.slug),
        price: typeof p.basePrice === 'number' ? p.basePrice : typeof p.price === 'number' ? p.price : 299,
        category: String(catName || 'Hair Care'),
        image: firstGalleryImg || '/images/lovixa-duo.jpg',
      }
    })

  return {
    navItems: navItems.length > 0 ? navItems : DEFAULT_HEADER.navItems,
    ctaButton: {
      enabled: Boolean(doc.ctaButton?.enabled && doc.ctaButton?.label),
      label: safeNonEmptyString(doc.ctaButton?.label, DEFAULT_HEADER.ctaButton.label),
      link: safeHref(doc.ctaButton?.link, DEFAULT_HEADER.ctaButton.link),
    },
    searchSettings: {
      searchPlaceholder: safeNonEmptyString(
        doc.searchSettings?.searchPlaceholder,
        DEFAULT_HEADER.searchSettings.searchPlaceholder,
      ),
      quickSearchChips:
        quickSearchChips.length > 0 ? quickSearchChips : DEFAULT_HEADER.searchSettings.quickSearchChips,
      featuredSearchProducts,
    },
  }
}

/** Normalizes Payload `footer` global doc with safe defaults across desktop, mobile, and PolicyNavigation. */
export function normalizeFooter(doc: any): LayoutFooterData {
  if (!doc || typeof doc !== 'object') return DEFAULT_FOOTER

  const mapLinks = (arr: any, fallback: LayoutLinkItem[]): LayoutLinkItem[] => {
    if (!Array.isArray(arr) || arr.length === 0) return fallback
    const cleaned = arr
      .filter((item: any) => item && typeof item.label === 'string' && item.label.trim().length > 0)
      .map((item: any) => ({
        label: String(item.label).trim(),
        link: safeHref(item.link, '/'),
      }))
    return cleaned.length > 0 ? cleaned : fallback
  }

  // Prefer explicit topCategories array; otherwise derive from featuredCategories relationships if populated
  let topCategories = mapLinks(doc.topCategories, [])
  if (topCategories.length === 0 && Array.isArray(doc.featuredCategories) && doc.featuredCategories.length > 0) {
    topCategories = doc.featuredCategories
      .filter((c: any) => c && typeof c === 'object' && c.slug && c.name)
      .map((c: any) => ({
        label: String(c.name),
        link: `/collections/${String(c.slug)}`,
      }))
  }
  if (topCategories.length === 0) {
    topCategories = DEFAULT_FOOTER.topCategories
  }

  const accountLinks: LayoutAccountLink[] =
    Array.isArray(doc.accountLinks) && doc.accountLinks.length > 0
      ? doc.accountLinks
          .filter((item: any) => item && typeof item.label === 'string' && item.label.trim().length > 0)
          .map((item: any) => {
            const action = ['route', 'account', 'orders', 'addresses', 'cart'].includes(item.action)
              ? item.action
              : 'route'
            return {
              label: String(item.label).trim(),
              action: action as LayoutAccountLink['action'],
              link: action === 'route' ? safeHref(item.link, '/account') : undefined,
            }
          })
      : DEFAULT_FOOTER.accountLinks

  const trustBadges: LayoutTrustBadge[] =
    Array.isArray(doc.trustBadges) && doc.trustBadges.length > 0
      ? doc.trustBadges
          .filter((b: any) => b && typeof b.label === 'string' && b.label.trim().length > 0)
          .map((b: any) => ({
            iconType: (['shipping', 'return', 'whatsapp'].includes(b.iconType)
              ? b.iconType
              : 'shipping') as FooterTrustIconType,
            label: String(b.label).trim(),
          }))
      : DEFAULT_FOOTER.trustBadges

  const policyLinks: LayoutPolicyLink[] =
    Array.isArray(doc.policyLinks) && doc.policyLinks.length > 0
      ? doc.policyLinks
          .filter((p: any) => p && typeof p.label === 'string' && p.label.trim().length > 0)
          .map((p: any) => ({
            label: String(p.label).trim(),
            link: safeHref(p.link, '/privacy-policy'),
            iconType: (['shipping', 'return', 'terms', 'privacy', 'faq', 'contact'].includes(p.iconType)
              ? p.iconType
              : 'terms') as PolicyIconType,
          }))
      : DEFAULT_FOOTER.policyLinks

  const uploadedLogoUrl = typeof doc.logo === 'object' && doc.logo !== null ? getMediaUrl(doc.logo, 'thumbnail') : ''

  return {
    logoUrl: uploadedLogoUrl || safeHref(doc.logoUrl, DEFAULT_FOOTER.logoUrl),
    logoAlt: safeNonEmptyString(doc.logoAlt, DEFAULT_FOOTER.logoAlt),
    tagline: safeNonEmptyString(doc.tagline, DEFAULT_FOOTER.tagline),
    copyright: safeNonEmptyString(doc.copyright, DEFAULT_FOOTER.copyright),
    usefulLinksHeading: safeNonEmptyString(doc.usefulLinksHeading, DEFAULT_FOOTER.usefulLinksHeading),
    usefulLinks: mapLinks(doc.usefulLinks, DEFAULT_FOOTER.usefulLinks),
    categoriesHeading: safeNonEmptyString(doc.categoriesHeading, DEFAULT_FOOTER.categoriesHeading),
    topCategories,
    accountHeading: safeNonEmptyString(doc.accountHeading, DEFAULT_FOOTER.accountHeading),
    accountLinks: accountLinks.length > 0 ? accountLinks : DEFAULT_FOOTER.accountLinks,
    socialHeading: safeNonEmptyString(doc.socialHeading, DEFAULT_FOOTER.socialHeading),
    trustBadges: trustBadges.length > 0 ? trustBadges : DEFAULT_FOOTER.trustBadges,
    showPaymentBadges: doc.showPaymentBadges !== false,
    policyNavHeading: safeNonEmptyString(doc.policyNavHeading, DEFAULT_FOOTER.policyNavHeading),
    policyLinks: policyLinks.length > 0 ? policyLinks : DEFAULT_FOOTER.policyLinks,
  }
}

async function runWithNextGlobalCache<T>(slug: string, depth: number, normalizer: (doc: any) => T, fallback: T): Promise<T> {
  const fetcher = async (): Promise<T> => {
    try {
      const payload = await getPayloadCached()
      const doc = await payload.findGlobal({
        slug: slug as never,
        depth,
        overrideAccess: true,
      })
      return normalizer(doc)
    } catch {
      return fallback
    }
  }

  try {
    const cachedFn = unstable_cache(fetcher, ['cms-layout-global', slug], {
      revalidate: CMS_CACHE_REVALIDATE_SECONDS,
      tags: ['cms-storefront', globalTag(slug)],
    })
    return await cachedFn()
  } catch {
    return await fetcher()
  }
}

/** Server-cached per-request reader for `announcement-bar` global with safe fallback. */
export const getAnnouncementBarData = cache(async (): Promise<LayoutAnnouncementBarData> => {
  return runWithNextGlobalCache('announcement-bar', 0, normalizeAnnouncementBar, DEFAULT_ANNOUNCEMENT_BAR)
})

/** Server-cached per-request reader for `header` global with safe fallback. */
export const getHeaderData = cache(async (): Promise<LayoutHeaderData> => {
  return runWithNextGlobalCache('header', 2, normalizeHeader, DEFAULT_HEADER)
})

/** Server-cached per-request reader for `footer` global with safe fallback. */
export const getFooterData = cache(async (): Promise<LayoutFooterData> => {
  return runWithNextGlobalCache('footer', 1, normalizeFooter, DEFAULT_FOOTER)
})

/** Server-cached per-request reader for `ui-copy` global with safe fallback. */
export const getUiCopyData = cache(async (): Promise<UiCopyData> => {
  return runWithNextGlobalCache('ui-copy', 0, normalizeUiCopy, DEFAULT_UI_COPY)
})

/** Server-cached per-request reader for `blog-settings` global with safe fallback. */
export const getBlogSettingsData = cache(async (): Promise<BlogSettingsData> => {
  return runWithNextGlobalCache('blog-settings', 0, normalizeBlogSettings, DEFAULT_BLOG_SETTINGS)
})
