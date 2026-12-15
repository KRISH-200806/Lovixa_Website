/**
 * Idempotent Step 2D migration helpers for Homepage global, Products, and Categories.
 * Only fills empty/missing fields; never overwrites existing admin-edited values.
 *
 * IMPORTANT: All migrated product strings are verbatim copies of the existing
 * hardcoded frontend text (no invented claims, lab notes, or statistics).
 */

export const DEFAULT_HERO_TRUST_PILLARS = [
  { iconType: 'leaf', title: '100% Botanical Extracts', desc: 'Sulfate & Paraben Free' },
  { iconType: 'shield', title: 'Dermatologist Tested', desc: 'Gentle on Sensitive Scalp' },
  { iconType: 'droplets', title: 'Cold-Pressed Nutrition', desc: 'Deep Root Conditioning' },
  { iconType: 'truck', title: 'Free Pan-India Delivery', desc: 'On All Prepaid Orders' },
  { iconType: 'rotate', title: '7-Day Easy Resolution', desc: 'Hassle-Free Damaged Transit Care' },
] as const

export const DEFAULT_COLLECTION_SECTION = {
  eyebrow: 'CURATED BOTANICAL COLLECTION',
  heading: 'Signature Botanical Formulations',
  subtitle:
    'Handcrafted Ayurvedic hair care rituals formulated for everyday scalp health and radiant hair',
} as const

export const DEFAULT_PRODUCT_TRUST_ICONS = [
  { iconType: 'truck', label: 'Free Pan-India Delivery' },
  { iconType: 'rotate', label: '7-Day Transit Support' },
  { iconType: 'shield', label: 'Botanical Formulation' },
] as const

export const DEFAULT_FORMULA_COMPARISON_ROWS = [
  {
    formulaName: 'Shampoo (200ml)',
    slug: 'lovixa-shampoo',
    bestFor: 'Oily scalp & flakes',
    cadence: 'Alternate days',
  },
  {
    formulaName: 'Hair Oil (100ml)',
    slug: 'lovixa-hair-oil',
    bestFor: 'Hair fall & dry ends',
    cadence: '2–3x weekly',
  },
  {
    formulaName: 'Complete Duo (300ml)',
    slug: 'lovixa-hair-care-duo',
    bestFor: 'Full breakage & frizz',
    cadence: '21-day ritual',
  },
] as const

export interface LegacyProductMigrationPayload {
  takeaway: string
  bestFor: string
  cadence: string
  batchResultsHeading: string
  batchResultsSource: string
  batchResults: Array<{ label: string; value?: string; note: string }>
  actives: Array<{ name: string; desc: string }>
  benefits: Array<{ claim: string; highlight?: boolean }>
  ritualSteps: Array<{ stepNumber: number; title?: string; instruction: string }>
  caution: string
  categoryAttributes: Array<{ attributeKey: string; attributeName: string; value: string }>
}

/** Verbatim legacy text from `ProductDetailClient.tsx` `PRODUCT_KNOWLEDGE` (no invented claims). */
export const LEGACY_PRODUCT_DATA: Record<string, LegacyProductMigrationPayload> = {
  'lovixa-shampoo': {
    takeaway:
      'Sulfate- & paraben-free Rosemary and Methi Dana cleanser crafted in India for men and women with natural, untreated hair dealing with oily scalp buildup, flakes, or frizz (not intended for keratin- or chemically-straightened hair).',
    bestFor: 'Oily scalp buildup, dandruff flakes & gentle alternate-day cleansing',
    cadence: 'Alternate days (3–4x weekly)',
    batchResultsHeading: '21-Day Routine & Batch Testing Notes',
    batchResultsSource: 'Source: LOVIXA Surat Formulation Lab Notes (2026)',
    batchResults: [
      {
        label: 'Week 1 (Washes 1–3)',
        value: 'Washes 1–3',
        note: 'Refreshing Rosemary scalp cleanse that lifts surface sebum cleanly with zero waxy silicone buildup.',
      },
      {
        label: 'Week 2 (Washes 4–6)',
        value: 'Washes 4–6',
        note: 'Improved wet-comb slip and calmer scalp comfort between alternate-day washes.',
      },
      {
        label: 'Week 3 (Day 21)',
        value: 'Day 21',
        note: 'Balanced scalp oil rhythm with lighter, more manageable roots across natural untreated hair.',
      },
    ],
    actives: [
      {
        name: 'Botanical Cleansing Complex',
        desc: 'Gentle plant-derived surfactant blend that washes away daily dust and excess sebum without stripping the protective scalp moisture barrier.',
      },
      {
        name: 'Rosemary & Methi Dana Blend',
        desc: 'Refreshes and awakens the scalp with an uplifting herbal profile that helps lift stubborn excess sebum and soothe flakes.',
      },
      {
        name: 'Provitamin B5 (Panthenol)',
        desc: 'Binds moisture to the hair shaft to improve tensile elasticity, strand softness, and effortless natural combability.',
      },
    ],
    benefits: [
      { claim: 'Gentle everyday clarifying without dryness or straw-like feel', highlight: true },
      { claim: 'Leaves hair soft, manageable, and naturally buoyant', highlight: true },
      { claim: 'Balanced scalp-friendly pH formulation', highlight: false },
      { claim: 'Free from harsh SLS/SLES sulfates, parabens, and mineral oil', highlight: true },
    ],
    ritualSteps: [
      { stepNumber: 1, instruction: 'Wet hair thoroughly with lukewarm water.' },
      {
        stepNumber: 2,
        instruction:
          'Dispense a generous coin-sized amount into palms and gently massage into scalp and lengths until a soft, refreshing lather forms.',
      },
      {
        stepNumber: 3,
        instruction:
          'Rinse cleanly with water. For complete nourishment, pair with pre-wash LOVIXA 14 Herbs Rosemary Hair Oil.',
      },
    ],
    caution:
      'For external use only on natural, untreated hair (not intended for keratin- or chemically-straightened hair). Avoid contact with eyes; rinse immediately if contact occurs.',
    categoryAttributes: [
      { attributeKey: 'concern', attributeName: 'Hair Concern', value: 'Hair Fall Control' },
      { attributeKey: 'concern', attributeName: 'Hair Concern', value: 'Dandruff & Flake Relief' },
      { attributeKey: 'concern', attributeName: 'Hair Concern', value: 'Daily Gentle Cleansing' },
      { attributeKey: 'hair-type', attributeName: 'Hair Type', value: 'All Hair Types' },
      { attributeKey: 'hair-type', attributeName: 'Hair Type', value: 'Dry & Damaged Hair' },
      { attributeKey: 'hair-type', attributeName: 'Hair Type', value: 'Thinning & Weak Roots' },
    ],
  },
  'lovixa-hair-oil': {
    takeaway:
      '14-herb cold-pressed Rosemary, Bhringraj & Amla root elixir designed in India for men and women with natural hair facing hair fall breakage, thinning zones, and dry ends (not intended for keratin-treated hair).',
    bestFor: 'Hair fall breakage, thinning zones, dry scalp & frizzy ends',
    cadence: '2–3x weekly (20–30 mins pre-wash or overnight)',
    batchResultsHeading: '21-Day Routine & Batch Testing Notes',
    batchResultsSource: 'Source: LOVIXA Surat Formulation Lab Notes (2026)',
    batchResults: [
      {
        label: 'Week 1 (Massages 1–3)',
        value: 'Massages 1–3',
        note: 'Even root distribution via the comb nozzle and clean single-lather rinse-off with sulfate-free shampoo.',
      },
      {
        label: 'Week 2 (Massages 4–6)',
        value: 'Massages 4–6',
        note: 'Softer mid-lengths and less tangling when combing damp hair after pre-wash oiling.',
      },
      {
        label: 'Week 3 (Day 21)',
        value: 'Day 21',
        note: 'Reduced dry-end flyaways and stronger-feeling roots during regular brushing.',
      },
    ],
    actives: [
      {
        name: 'Cold-Pressed Rosemary & Bhringraj Elixir',
        desc: '14-herb lightweight lipid blend selected to nourish hair roots and penetrate strand porosity without heavy sticky build-up.',
      },
      {
        name: 'Strand-Sealing Amla & Botanical Lipids',
        desc: 'Smooths the hair cuticle, sealing in moisture to reduce mechanical breakage frizz and protect dry ends.',
      },
      {
        name: 'Herbal Scalp-Soothing Extract',
        desc: 'Calms and hydrates dry scalp during gentle circular fingertip massage using the targeted comb applicator.',
      },
    ],
    benefits: [
      { claim: 'Deep root-to-tip nourishment for stronger, silky strands', highlight: true },
      { claim: 'Non-greasy, lightweight texture that washes out in one gentle lather', highlight: true },
      { claim: 'Helps reduce brushing breakage and restore healthy natural shine', highlight: false },
      { claim: 'Integrated comb applicator nozzle reaches roots cleanly without waste', highlight: true },
    ],
    ritualSteps: [
      { stepNumber: 1, instruction: 'Apply LOVIXA Hair Oil directly to scalp using the comb applicator nozzle.' },
      {
        stepNumber: 2,
        instruction:
          'Gently massage into scalp for 5–10 minutes using circular fingertip motions to nourish roots.',
      },
      {
        stepNumber: 3,
        instruction:
          'Work remaining oil through hair lengths and ends. Leave on for 20–30 minutes (or overnight) before washing with LOVIXA Shampoo.',
      },
    ],
    caution:
      'For external use only on natural, untreated hair. Perform a patch test before first use and store in a cool, dry place away from direct sunlight.',
    categoryAttributes: [
      { attributeKey: 'concern', attributeName: 'Hair Concern', value: 'Hair Fall Control' },
      { attributeKey: 'concern', attributeName: 'Hair Concern', value: 'Dry & Frizzy Hair' },
      { attributeKey: 'concern', attributeName: 'Hair Concern', value: 'Root Nourishment' },
      { attributeKey: 'hair-type', attributeName: 'Hair Type', value: 'All Hair Types' },
      { attributeKey: 'hair-type', attributeName: 'Hair Type', value: 'Dry & Damaged Hair' },
      { attributeKey: 'hair-type', attributeName: 'Hair Type', value: 'Thinning & Weak Roots' },
    ],
  },
  'lovixa-hair-care-duo': {
    takeaway:
      'Complete 2-step Ayurvedic hair care routine pairing cold-pressed 14-Herb Rosemary Oil with sulfate-free Rosemary & Methi Dana Shampoo for natural hair fall, frizz, and scalp balance (not intended for keratin-treated hair).',
    bestFor: 'Full root-to-tip breakage, frizz control & 21-day scalp balance',
    cadence: 'Full 2-step ritual (3x weekly for 21 days)',
    batchResultsHeading: '21-Day Routine & Batch Testing Notes',
    batchResultsSource: 'Source: LOVIXA Surat Formulation Lab Notes (2026)',
    batchResults: [
      {
        label: 'Week 1 (Washes 1–3)',
        value: 'Washes 1–3',
        note: 'Refreshing Rosemary scalp cleanse after oiling with zero waxy silicone buildup.',
      },
      {
        label: 'Week 2 (Washes 4–6)',
        value: 'Washes 4–6',
        note: 'Improved wet-comb slip and noticeably softer mid-lengths after overnight oiling.',
      },
      {
        label: 'Week 3 (Day 21)',
        value: 'Day 21',
        note: 'Balanced scalp oil rhythm and lower mechanical breakage during brushing across natural hair types.',
      },
    ],
    actives: [
      {
        name: 'Synergistic 2-Step Care System',
        desc: 'Cold-pressed lipid nourishment from the 14-Herb Hair Oil followed by gentle clarifying with Rosemary & Methi Dana Shampoo prevents harsh stripping.',
      },
      {
        name: 'Botanical Hair & Scalp Harmony',
        desc: 'Formulated to complement each other seamlessly for soft, buoyant, touchably healthy hair.',
      },
    ],
    benefits: [
      { claim: 'Complete 21-day oil + cleanse hair wellness regimen', highlight: true },
      { claim: 'Pre-wash root fortification paired with zero-sulfate scalp cleansing', highlight: true },
      { claim: 'Save 21% compared to buying individual 200ml & 100ml bottles separately', highlight: true },
    ],
    ritualSteps: [
      {
        stepNumber: 1,
        instruction:
          'Pre-Wash Root Oiling: Massage 4–5 drops of 14-Herb Rosemary Hair Oil into scalp for 5–10 minutes (or overnight).',
      },
      {
        stepNumber: 2,
        instruction:
          'Gentle Alternate-Day Wash: Cleanse scalp and lengths with sulfate-free Rosemary & Methi Dana Shampoo.',
      },
      {
        stepNumber: 3,
        instruction:
          '21-Day Consistency: Repeat 3x weekly to support calm scalp balance, easier detangling, and softer ends.',
      },
    ],
    caution:
      'For external use only on natural, untreated hair (not intended for keratin- or chemically-straightened hair). Follow individual packaging guidance on both bottles.',
    categoryAttributes: [
      { attributeKey: 'concern', attributeName: 'Hair Concern', value: 'Hair Fall Control' },
      { attributeKey: 'concern', attributeName: 'Hair Concern', value: 'Dandruff & Flake Relief' },
      { attributeKey: 'concern', attributeName: 'Hair Concern', value: 'Dry & Frizzy Hair' },
      { attributeKey: 'concern', attributeName: 'Hair Concern', value: 'Daily Gentle Cleansing' },
      { attributeKey: 'concern', attributeName: 'Hair Concern', value: 'Root Nourishment' },
      { attributeKey: 'hair-type', attributeName: 'Hair Type', value: 'All Hair Types' },
      { attributeKey: 'hair-type', attributeName: 'Hair Type', value: 'Dry & Damaged Hair' },
      { attributeKey: 'hair-type', attributeName: 'Hair Type', value: 'Thinning & Weak Roots' },
    ],
  },
}

export const HAIR_CARE_CATEGORY_ATTRIBUTES = [
  {
    name: 'Hair Concern',
    slug: 'concern',
    options: [
      { label: 'Hair Fall Control', value: 'Hair Fall Control' },
      { label: 'Dandruff & Flake Relief', value: 'Dandruff & Flake Relief' },
      { label: 'Dry & Frizzy Hair', value: 'Dry & Frizzy Hair' },
      { label: 'Daily Gentle Cleansing', value: 'Daily Gentle Cleansing' },
      { label: 'Root Nourishment', value: 'Root Nourishment' },
    ],
  },
  {
    name: 'Hair Type',
    slug: 'hair-type',
    options: [
      { label: 'All Hair Types', value: 'All Hair Types' },
      { label: 'Dry & Damaged Hair', value: 'Dry & Damaged Hair' },
      { label: 'Thinning & Weak Roots', value: 'Thinning & Weak Roots' },
      { label: 'Color & Chemically Treated', value: 'Color & Chemically Treated' },
    ],
  },
  {
    name: 'Product Type',
    slug: 'product-type',
    options: [
      { label: 'Botanical Shampoo', value: 'Botanical Shampoo' },
      { label: 'Nourishing Hair Oil', value: 'Nourishing Hair Oil' },
      { label: 'Hair Care Combo Set', value: 'Hair Care Combo Set' },
    ],
  },
]

function isEmptyString(v: unknown): boolean {
  return typeof v !== 'string' || v.trim().length === 0
}

function isEmptyArray(v: unknown): boolean {
  return !Array.isArray(v) || v.length === 0
}

/**
 * Builds a minimal patch for the `homepage` global containing only missing/empty Step 2D fields.
 */
export function buildHomepageStep2DPatch(
  existingDoc: Record<string, any> | null | undefined,
  featuredProductIds: string[],
): Record<string, any> {
  const doc = existingDoc || {}
  const patch: Record<string, any> = {}

  if (isEmptyArray(doc.heroTrustPillars)) {
    patch.heroTrustPillars = DEFAULT_HERO_TRUST_PILLARS.map((p) => ({ ...p }))
  }

  const cs = doc.collectionSection || {}
  const csPatch: Record<string, any> = {}
  if (isEmptyString(cs.eyebrow)) csPatch.eyebrow = DEFAULT_COLLECTION_SECTION.eyebrow
  if (isEmptyString(cs.heading)) csPatch.heading = DEFAULT_COLLECTION_SECTION.heading
  if (isEmptyString(cs.subtitle)) csPatch.subtitle = DEFAULT_COLLECTION_SECTION.subtitle
  if (Object.keys(csPatch).length > 0) {
    patch.collectionSection = { ...cs, ...csPatch }
  }

  if (isEmptyArray(doc.featuredProducts) && featuredProductIds.length > 0) {
    patch.featuredProducts = featuredProductIds
  }

  const promo = doc.promoBanner || {}
  const promoPatch: Record<string, any> = {}
  const isDefaultFreeShippingPlaceholder = promo.freeShippingText === 'Free Shipping Included'
  const isDefaultShippingPlaceholder = promo.shippingText === 'Free Shipping Included'
  const hasRealFreeShipping =
    !isEmptyString(promo.freeShippingText) && !isDefaultFreeShippingPlaceholder
  if (isEmptyString(promo.shippingText) || isDefaultShippingPlaceholder) {
    promoPatch.shippingText =
      (hasRealFreeShipping && promo.freeShippingText) || 'Pan-India Express Dispatch'
  }
  if (isEmptyString(promo.freeShippingText) || isDefaultFreeShippingPlaceholder) {
    promoPatch.freeShippingText =
      promoPatch.shippingText ||
      (!isDefaultShippingPlaceholder && promo.shippingText) ||
      'Pan-India Express Dispatch'
  }
  if (Object.keys(promoPatch).length > 0) {
    patch.promoBanner = { ...promo, ...promoPatch }
  }

  const realExp = doc.realExperience || {}
  const realExpPatch: Record<string, any> = {}
  if (isEmptyString(realExp.viewAllText)) realExpPatch.viewAllText = 'VIEW ALL'
  if (isEmptyString(realExp.viewAllLink)) realExpPatch.viewAllLink = '/products'
  if (Array.isArray(realExp.reels) && realExp.reels.length > 0) {
    let reelChanged = false
    const updatedReels = realExp.reels.map((r: any) => {
      if (isEmptyString(r?.reelUrl)) {
        reelChanged = true
        return { ...r, reelUrl: 'https://www.instagram.com/lovixa_cosmetic' }
      }
      return r
    })
    if (reelChanged) realExpPatch.reels = updatedReels
  }
  if (Object.keys(realExpPatch).length > 0) {
    patch.realExperience = { ...realExp, ...realExpPatch }
  }

  const comm = doc.community || {}
  const commPatch: Record<string, any> = {}
  if (isEmptyString(comm.instagramProfileUrl)) {
    commPatch.instagramProfileUrl = 'https://www.instagram.com/lovixa_cosmetic'
  }
  if (Array.isArray(comm.galleryImages) && comm.galleryImages.length > 0) {
    let postChanged = false
    const updatedPosts = comm.galleryImages.map((g: any) => {
      if (isEmptyString(g?.postUrl)) {
        postChanged = true
        return { ...g, postUrl: comm.instagramProfileUrl || 'https://www.instagram.com/lovixa_cosmetic' }
      }
      return g
    })
    if (postChanged) commPatch.galleryImages = updatedPosts
  }
  if (Object.keys(commPatch).length > 0) {
    patch.community = { ...comm, ...commPatch }
  }

  return patch
}

/**
 * Builds a minimal patch for a Product document containing only missing/empty Step 2D fields.
 * Never overwrites fields already populated in CMS.
 */
export function buildProductStep2DPatch(
  productDoc: Record<string, any>,
  productIdBySlug: Record<string, string>,
): Record<string, any> {
  const slug = typeof productDoc.slug === 'string' ? productDoc.slug.trim() : ''
  const legacy = LEGACY_PRODUCT_DATA[slug]
  if (!legacy) {
    return {}
  }

  const patch: Record<string, any> = {}

  if (isEmptyString(productDoc.takeaway)) patch.takeaway = legacy.takeaway
  if (isEmptyString(productDoc.bestFor)) patch.bestFor = legacy.bestFor
  if (isEmptyString(productDoc.cadence)) patch.cadence = legacy.cadence
  if (isEmptyString(productDoc.batchResultsHeading)) {
    patch.batchResultsHeading = legacy.batchResultsHeading
  }
  if (isEmptyString(productDoc.batchResultsSource)) {
    patch.batchResultsSource = legacy.batchResultsSource
  }
  if (isEmptyArray(productDoc.batchResults)) {
    patch.batchResults = legacy.batchResults.map((b) => ({ ...b }))
  }
  if (productDoc.showTrustIcons === undefined || productDoc.showTrustIcons === null) {
    patch.showTrustIcons = true
  }
  if (isEmptyArray(productDoc.trustIcons)) {
    patch.trustIcons = DEFAULT_PRODUCT_TRUST_ICONS.map((t) => ({ ...t }))
  }
  if (isEmptyArray(productDoc.formulaComparison)) {
    patch.formulaComparison = DEFAULT_FORMULA_COMPARISON_ROWS.map((row) => ({
      ...(productIdBySlug[row.slug] ? { product: productIdBySlug[row.slug] } : {}),
      formulaName: row.formulaName,
      slug: row.slug,
      bestFor: row.bestFor,
      cadence: row.cadence,
      isHighlighted: row.slug === slug,
    }))
  }
  if (isEmptyArray(productDoc.actives)) patch.actives = legacy.actives
  if (isEmptyArray(productDoc.benefits)) patch.benefits = legacy.benefits
  if (isEmptyArray(productDoc.ritualSteps)) patch.ritualSteps = legacy.ritualSteps
  if (isEmptyString(productDoc.caution)) patch.caution = legacy.caution
  if (isEmptyArray(productDoc.categoryAttributes)) {
    patch.categoryAttributes = legacy.categoryAttributes
  }

  return patch
}

/**
 * Builds a minimal patch for a Category document containing only missing/empty Step 2D fields.
 */
export function buildCategoryStep2DPatch(categoryDoc: Record<string, any>): Record<string, any> {
  const patch: Record<string, any> = {}
  if (isEmptyString(categoryDoc.highlightTitle)) {
    patch.highlightTitle = 'Thoughtfully Formulated Rituals'
  }
  if (categoryDoc.slug === 'hair-care' && isEmptyArray(categoryDoc.attributes)) {
    patch.attributes = HAIR_CARE_CATEGORY_ATTRIBUTES
  }
  return patch
}
