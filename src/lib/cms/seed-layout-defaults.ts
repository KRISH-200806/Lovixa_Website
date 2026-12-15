import {
  DEFAULT_ANNOUNCEMENT_BAR,
  DEFAULT_FOOTER,
  DEFAULT_HEADER,
} from './layout'

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val && typeof val === 'object' && !Array.isArray(val))
}

function isEmptyField(val: unknown): boolean {
  if (val === undefined || val === null) return true
  if (typeof val === 'string') return val.trim().length === 0
  if (Array.isArray(val)) return val.length === 0
  return false
}

/**
 * Builds an idempotent patch object containing ONLY fields missing/empty in `existing`.
 * Already-populated admin edits (booleans, strings, non-empty arrays) are preserved untouched.
 */
export function buildMissingGlobalPatch(
  existing: Record<string, unknown> | null | undefined,
  defaults: Record<string, unknown>,
): Record<string, unknown> {
  const current = existing && typeof existing === 'object' ? existing : {}
  const patch: Record<string, unknown> = {}

  for (const [key, defVal] of Object.entries(defaults)) {
    const curVal = current[key]
    if (isPlainObject(defVal)) {
      const nestedPatch = buildMissingGlobalPatch(
        isPlainObject(curVal) ? curVal : {},
        defVal,
      )
      if (Object.keys(nestedPatch).length > 0) {
        patch[key] = { ...(isPlainObject(curVal) ? curVal : {}), ...nestedPatch }
      }
      continue
    }

    if (typeof defVal === 'boolean') {
      if (curVal === undefined || curVal === null) {
        patch[key] = defVal
      }
      continue
    }

    if (isEmptyField(curVal)) {
      patch[key] = defVal
    }
  }

  return patch
}

export const LAYOUT_GLOBAL_DEFAULTS = {
  'announcement-bar': {
    enabled: DEFAULT_ANNOUNCEMENT_BAR.enabled,
    backgroundColor: DEFAULT_ANNOUNCEMENT_BAR.backgroundColor,
    textColor: DEFAULT_ANNOUNCEMENT_BAR.textColor,
    borderColor: DEFAULT_ANNOUNCEMENT_BAR.borderColor,
    messages: DEFAULT_ANNOUNCEMENT_BAR.messages.map((m) => ({
      iconType: m.iconType,
      text: m.text,
      highlight: m.highlight || '',
      link: m.link,
    })),
  },
  header: {
    navItems: DEFAULT_HEADER.navItems.map((item) => ({
      label: item.label,
      mobileLabel: item.mobileLabel || '',
      link: item.link,
      badge: item.badge || '',
      showOnDesktop: item.showOnDesktop,
      showOnMobile: item.showOnMobile,
      highlight: item.highlight,
      children: item.children,
    })),
    ctaButton: {
      enabled: DEFAULT_HEADER.ctaButton.enabled,
      label: DEFAULT_HEADER.ctaButton.label,
      link: DEFAULT_HEADER.ctaButton.link,
    },
    searchSettings: {
      searchPlaceholder: DEFAULT_HEADER.searchSettings.searchPlaceholder,
      quickSearchChips: DEFAULT_HEADER.searchSettings.quickSearchChips.map((label) => ({ label })),
    },
  },
  footer: {
    logoUrl: DEFAULT_FOOTER.logoUrl,
    logoAlt: DEFAULT_FOOTER.logoAlt,
    tagline: DEFAULT_FOOTER.tagline,
    copyright: DEFAULT_FOOTER.copyright,
    usefulLinksHeading: DEFAULT_FOOTER.usefulLinksHeading,
    usefulLinks: DEFAULT_FOOTER.usefulLinks,
    categoriesHeading: DEFAULT_FOOTER.categoriesHeading,
    topCategories: DEFAULT_FOOTER.topCategories,
    accountHeading: DEFAULT_FOOTER.accountHeading,
    accountLinks: DEFAULT_FOOTER.accountLinks,
    socialHeading: DEFAULT_FOOTER.socialHeading,
    trustBadges: DEFAULT_FOOTER.trustBadges,
    showPaymentBadges: DEFAULT_FOOTER.showPaymentBadges,
    policyNavHeading: DEFAULT_FOOTER.policyNavHeading,
    policyLinks: DEFAULT_FOOTER.policyLinks,
  },
} as const
