import { LEGACY_PRODUCT_DATA } from './catalog-migration'

export interface ClaimReplacementRecord {
  target: string
  field: string
  before: string
  after: string
  evidenceHint?: string
}

export interface Phase4PatchResult<T = Record<string, any>> {
  patch: T
  changes: ClaimReplacementRecord[]
}

const STRING_SOFTEN_RULES: Array<{
  pattern: RegExp
  replace: string
  evidenceHint?: string
}> = [
  {
    pattern: /dermatologically tested clinical efficacy/gi,
    replace: 'gentle, scalp-friendly botanical care',
    evidenceHint: 'Dermatological / clinical evaluation report',
  },
  {
    pattern: /Dermatologically evaluated,?\s*visible scalp balancing and hair strength results you can feel\.?/gi,
    replace: 'Thoughtfully blended botanical oils and mild plant cleansers for comfortable daily hair care.',
    evidenceHint: 'Dermatological / clinical study report',
  },
  {
    pattern: /,\s*dermatologically evaluated,?/gi,
    replace: '',
    evidenceHint: 'Dermatological evaluation report',
  },
  {
    pattern: /Dermatologically Tested|Dermatologist[- ]Tested|Dermatologically Approved|Dermatologist Safe/gi,
    replace: 'Gentle on Sensitive Scalp',
    evidenceHint: 'Independent dermatological patch-test / safety certificate',
  },
  {
    pattern: /100%\s*Pure Botanical Extracts/gi,
    replace: 'Botanical-Rich Extracts',
    evidenceHint: '100% pure botanical composition verification / INCI check',
  },
  {
    pattern: /100%\s*Botanical Extracts/gi,
    replace: 'Botanical-Rich Formula',
    evidenceHint: '100% botanical composition verification',
  },
  {
    pattern: /100%\s*Botanical/gi,
    replace: 'Botanical-Rich Formula',
    evidenceHint: '100% botanical INCI audit',
  },
  {
    pattern: /100%\s*Authentic Ayurvedic|100%\s*Ayurvedic/gi,
    replace: 'Botanical-Rich Hair Care',
    evidenceHint: '100% Ayurvedic composition proof',
  },
  {
    pattern: /AYUSH Certified/gi,
    replace: 'Batch Quality Care',
    evidenceHint: 'Official AYUSH manufacturing license / certificate',
  },
  {
    pattern: /Lab-Tested Purity/gi,
    replace: 'Thoughtful Standards',
    evidenceHint: 'Third-party lab purity certificate of analysis (COA)',
  },
  {
    pattern: /Adheres to stringent quality and botanical standardization protocols\.?/gi,
    replace: 'Prepared in small batches with careful botanical inspection.',
    evidenceHint: 'Botanical standardization protocol documentation',
  },
  {
    pattern: /balanced pH levels/gi,
    replace: 'thoughtfully balanced ingredients',
    evidenceHint: 'Batch pH lab test logs',
  },
  {
    pattern: /pH-conscious balances/gi,
    replace: 'gentle plant-derived ingredients',
    evidenceHint: 'Batch pH lab test logs',
  },
  {
    pattern: /Helps reduce brushing breakage and restore healthy natural shine/gi,
    replace: 'Conditions hair strands for smoother combing and natural shine',
    evidenceHint: 'Breakage / tensile test data',
  },
  {
    pattern: /Step 3:\s*Repeat 3x weekly for visible density and reduced breakage within 21 days\.?/gi,
    replace: 'Step 3: Repeat 3x weekly as part of a consistent scalp and strand care routine.',
    evidenceHint: '21-day clinical density & breakage measurements',
  },
  {
    pattern: /100%\s*Cruelty-Free/gi,
    replace: 'Cruelty-Free',
  },
]

export function softenClaimText(
  input: string,
  target: string,
  field: string,
): { text: string; changes: ClaimReplacementRecord[] } {
  let current = input
  const changes: ClaimReplacementRecord[] = []

  for (const rule of STRING_SOFTEN_RULES) {
    if (rule.pattern.test(current)) {
      rule.pattern.lastIndex = 0
      const next = current.replace(rule.pattern, rule.replace).replace(/\s{2,}/g, ' ').trim()
      if (next !== current) {
        changes.push({
          target,
          field,
          before: current,
          after: next,
          evidenceHint: rule.evidenceHint,
        })
        current = next
      }
    }
  }
  return { text: current, changes }
}

export function buildSeoSettingsPhase4Patch(doc: Record<string, any>): Phase4PatchResult {
  const patch: Record<string, any> = {}
  const changes: ClaimReplacementRecord[] = []

  const curTitle = typeof doc.siteTitle === 'string' ? doc.siteTitle.trim() : ''
  const legacyDefaultTitle = 'LOVIXA COSMETIC | Pure Botanical Hair Wellness'
  if (
    !curTitle ||
    curTitle === legacyDefaultTitle ||
    curTitle.includes('Coming Soon') ||
    curTitle.length > 60
  ) {
    const nextTitle = 'LOVIXA COSMETIC | Botanical Shampoo & Hair Oil'
    if (curTitle !== nextTitle) {
      patch.siteTitle = nextTitle
      changes.push({
        target: 'global:seo-settings',
        field: 'siteTitle',
        before: curTitle || '(empty)',
        after: nextTitle,
      })
    }
  }

  if (doc.canonicalBaseUrl === 'https://lovixacosmetic.com') {
    patch.canonicalBaseUrl = 'https://www.lovixacosmetic.com'
    changes.push({
      target: 'global:seo-settings',
      field: 'canonicalBaseUrl',
      before: 'https://lovixacosmetic.com',
      after: 'https://www.lovixacosmetic.com',
    })
  }

  const org = (doc.organization || {}) as Record<string, any>
  if (org.isPhysicalStore === undefined || org.isPhysicalStore === null) {
    patch.organization = { ...org, isPhysicalStore: false }
  }

  return { patch, changes }
}

const DEMO_REEL_CUSTOMERS = new Set([
  'Priya S., Mumbai',
  'Ananya M., Delhi',
  'Kavita R., Ahmedabad',
  'Sneha P., Bengaluru',
  'Rhea D., Pune',
])

export function buildHomepagePhase4Patch(doc: Record<string, any>): Phase4PatchResult {
  const patch: Record<string, any> = {}
  const changes: ClaimReplacementRecord[] = []

  // 1. Hero Slide 0 H1 (Option A)
  if (Array.isArray(doc.heroSlides) && doc.heroSlides.length > 0) {
    const slides = doc.heroSlides.map((s: any) => ({ ...s }))
    const slide0 = slides[0]
    let slideChanged = false

    if (
      slide0.heading === 'Embrace Your Natural Beauty' ||
      slide0.heading === 'Botanical Hair Wellness:'
    ) {
      changes.push({
        target: 'global:homepage',
        field: 'heroSlides[0].heading',
        before: slide0.heading,
        after: 'Ayurvedic Hair Wellness',
      })
      slide0.heading = 'Ayurvedic Hair Wellness'
      slideChanged = true
    }

    if (
      slide0.highlightHeading === 'Everyday Hair Care Essentials' ||
      slide0.highlightHeading === 'Herbal Shampoo & Hair Oil'
    ) {
      changes.push({
        target: 'global:homepage',
        field: 'heroSlides[0].highlightHeading',
        before: slide0.highlightHeading,
        after: 'Crafted for Daily Scalp Care',
      })
      slide0.highlightHeading = 'Crafted for Daily Scalp Care'
      slideChanged = true
    }

    for (let i = 0; i < slides.length; i++) {
      for (const f of ['badge', 'subheading'] as const) {
        if (typeof slides[i][f] === 'string' && slides[i][f].trim()) {
          const res = softenClaimText(slides[i][f], 'global:homepage', `heroSlides[${i}].${f}`)
          if (res.changes.length > 0) {
            slides[i][f] = res.text
            changes.push(...res.changes)
            slideChanged = true
          }
        }
      }
    }

    if (slideChanged) patch.heroSlides = slides
  }

  // 2. Quick Summary & E-E-A-T defaults (fill empty only)
  if (!doc.quickSummary || !doc.quickSummary.summaryText) {
    patch.quickSummary = {
      enabled: true,
      eyebrow: doc.quickSummary?.eyebrow || 'IN SHORT',
      heading: doc.quickSummary?.heading || 'What Does LOVIXA COSMETIC Offer?',
      summaryText:
        'LOVIXA COSMETIC crafts botanical-rich hair care essentials in Surat, Gujarat for everyday untreated hair and scalp routines. Our core catalog includes the 200ml Rosemary & Methi Dana Shampoo, 100ml cold-pressed 14-herb Rosemary Hair Oil, and the 2-step Hair Care Duo — made without harsh sulfates, parabens, or silicones with pan-India delivery.',
    }
  }

  if (!doc.eeatSection || (!doc.eeatSection.sourcingNote && !doc.eeatSection.manufacturingNote)) {
    patch.eeatSection = {
      heading: doc.eeatSection?.heading || 'Origin, Formulation & Transparency',
      founderName: doc.eeatSection?.founderName || '',
      founderRole: doc.eeatSection?.founderRole || '',
      founderNote: doc.eeatSection?.founderNote || '',
      sourcingNote:
        doc.eeatSection?.sourcingNote ||
        'Small-batch botanical hair care prepared with Rosemary, Methi Dana (fenugreek), Bhringraj, and Amla extracts — free from SLS/SLES sulfates, parabens, and mineral oils.',
      manufacturingNote:
        doc.eeatSection?.manufacturingNote ||
        'Dispatched from LOVIXA COSMETIC in Punagam, Varachha, Surat, Gujarat (395011) across serviceable Indian pin codes.',
    }
  }

  // 3. Trust pillars claim softening
  if (Array.isArray(doc.heroTrustPillars) && doc.heroTrustPillars.length > 0) {
    const pillars = doc.heroTrustPillars.map((p: any) => ({ ...p }))
    let changed = false
    for (let i = 0; i < pillars.length; i++) {
      const p = pillars[i]
      if (typeof p.title === 'string') {
        const res = softenClaimText(p.title, 'global:homepage', `heroTrustPillars[${i}].title`)
        if (res.changes.length > 0) {
          p.title = res.text
          changes.push(...res.changes)
          changed = true
        }
      }
      if (p.title === 'Gentle on Sensitive Scalp' && p.desc === 'Gentle on Sensitive Scalp') {
        changes.push({
          target: 'global:homepage',
          field: `heroTrustPillars[${i}].desc`,
          before: p.desc,
          after: 'Mild Everyday Cleanser',
        })
        p.desc = 'Mild Everyday Cleanser'
        changed = true
      }
    }
    if (changed) patch.heroTrustPillars = pillars
  }

  // 4. Why Choose Us
  if (doc.whyChooseUs && Array.isArray(doc.whyChooseUs.pillars)) {
    const pillars = doc.whyChooseUs.pillars.map((p: any) => ({ ...p }))
    let changed = false
    for (let i = 0; i < pillars.length; i++) {
      if (typeof pillars[i].desc === 'string') {
        const res = softenClaimText(pillars[i].desc, 'global:homepage', `whyChooseUs.pillars[${i}].desc`)
        if (res.changes.length > 0) {
          pillars[i].desc = res.text
          changes.push(...res.changes)
          changed = true
        }
      }
    }
    if (changed) patch.whyChooseUs = { ...doc.whyChooseUs, pillars }
  }

  // 5. Concerns section steps
  if (doc.concernsSection && Array.isArray(doc.concernsSection.concerns)) {
    const concerns = doc.concernsSection.concerns.map((c: any) => ({
      ...c,
      steps: Array.isArray(c.steps) ? c.steps.map((s: any) => ({ ...s })) : c.steps,
    }))
    let changed = false
    for (let i = 0; i < concerns.length; i++) {
      if (Array.isArray(concerns[i].steps)) {
        for (let j = 0; j < concerns[i].steps.length; j++) {
          const stepText = concerns[i].steps[j]?.stepText
          if (typeof stepText === 'string') {
            const res = softenClaimText(
              stepText,
              'global:homepage',
              `concernsSection.concerns[${i}].steps[${j}].stepText`,
            )
            if (res.changes.length > 0) {
              concerns[i].steps[j].stepText = res.text
              changes.push(...res.changes)
              changed = true
            }
          }
        }
      }
    }
    if (changed) patch.concernsSection = { ...doc.concernsSection, concerns }
  }

  // 6. Promo Banner
  if (doc.promoBanner) {
    const nextPromo = { ...doc.promoBanner }
    let changed = false
    if (Array.isArray(nextPromo.features)) {
      nextPromo.features = nextPromo.features.map((f: any, idx: number) => {
        const text = typeof f === 'string' ? f : f?.text
        if (typeof text !== 'string') return f
        const res = softenClaimText(text, 'global:homepage', `promoBanner.features[${idx}]`)
        if (res.changes.length > 0) {
          changes.push(...res.changes)
          changed = true
          return typeof f === 'string' ? res.text : { ...f, text: res.text }
        }
        return f
      })
    }
    if (typeof nextPromo.trustText === 'string') {
      const res = softenClaimText(nextPromo.trustText, 'global:homepage', 'promoBanner.trustText')
      if (res.changes.length > 0) {
        nextPromo.trustText = res.text
        changes.push(...res.changes)
        changed = true
      }
    }
    if (changed) patch.promoBanner = nextPromo
  }

  // 7. Brand Story
  if (doc.brandStory) {
    const nextBrand = { ...doc.brandStory }
    let changed = false
    if (typeof nextBrand.storyText === 'string') {
      const res = softenClaimText(nextBrand.storyText, 'global:homepage', 'brandStory.storyText')
      if (res.changes.length > 0) {
        nextBrand.storyText = res.text
        changes.push(...res.changes)
        changed = true
      }
    }
    if (Array.isArray(nextBrand.seals)) {
      nextBrand.seals = nextBrand.seals.map((seal: any, idx: number) => {
        const nextSeal = { ...seal }
        for (const key of ['title', 'subtitle', 'desc'] as const) {
          if (typeof nextSeal[key] === 'string') {
            const res = softenClaimText(
              nextSeal[key],
              'global:homepage',
              `brandStory.seals[${idx}].${key}`,
            )
            if (res.changes.length > 0) {
              nextSeal[key] = res.text
              changes.push(...res.changes)
              changed = true
            }
          }
        }
        return nextSeal
      })
    }
    if (changed) patch.brandStory = nextBrand
  }

  // 8. FAQs item 0 (remove pH-balanced, dermatologically tested, color-treated contradiction)
  if (doc.faqs && Array.isArray(doc.faqs.items)) {
    const items = doc.faqs.items.map((item: any) => ({ ...item }))
    let changed = false
    for (let i = 0; i < items.length; i++) {
      const ans = items[i]?.answer
      if (typeof ans === 'string' && /pH-balanced|dermatologically tested|100% clean|100% vegan/i.test(ans)) {
        if (/color-treated hair/i.test(ans)) {
          const replacement =
            'LOVIXA Shampoo and Hair Oil are botanical-rich formulations made without harsh sulfates (SLS/SLES), parabens, mineral oils, or synthetic silicones for natural, untreated hair and comfortable everyday scalp care. Note: They are not intended for keratin- or chemically-straightened hair.'
          changes.push({
            target: 'global:homepage',
            field: `faqs.items[${i}].answer`,
            before: ans,
            after: replacement,
            evidenceHint: 'Dermatological test report & color-treated hair compatibility test',
          })
          items[i].answer = replacement
          changed = true
        } else {
          const res = softenClaimText(ans, 'global:homepage', `faqs.items[${i}].answer`)
          if (res.changes.length > 0) {
            items[i].answer = res.text
            changes.push(...res.changes)
            changed = true
          }
        }
      }
    }
    if (changed) patch.faqs = { ...doc.faqs, items }
  }

  // 9. Remove hardcoded placeholder testimonials in realExperience.reels
  if (
    doc.realExperience &&
    Array.isArray(doc.realExperience.reels) &&
    doc.realExperience.reels.length > 0 &&
    doc.realExperience.reels.every((r: any) => DEMO_REEL_CUSTOMERS.has(String(r?.customerName || '')))
  ) {
    changes.push({
      target: 'global:homepage',
      field: 'realExperience.reels',
      before: `${doc.realExperience.reels.length} hardcoded demo reels (${doc.realExperience.reels.map((r: any) => r.customerName).join('; ')})`,
      after: '[] (hidden until verified consented customer content is uploaded)',
      evidenceHint: 'Consented real customer video testimonials & permissions',
    })
    patch.realExperience = {
      ...doc.realExperience,
      heading:
        doc.realExperience.heading === 'Real Experience'
          ? 'Real Rituals & Community Moments'
          : doc.realExperience.heading,
      subtitle:
        doc.realExperience.subtitle ===
        'Real customers sharing their unfiltered Ayurvedic hair transformations'
          ? 'Consented routines and product rituals shared by our community'
          : doc.realExperience.subtitle,
      reels: [],
    }
  }

  return { patch, changes }
}

export function buildAnnouncementBarPhase4Patch(doc: Record<string, any>): Phase4PatchResult {
  const changes: ClaimReplacementRecord[] = []
  if (!Array.isArray(doc.messages)) return { patch: {}, changes }

  let changed = false
  const messages = doc.messages.map((m: any, idx: number) => {
    const next = { ...m }
    if (typeof next.text === 'string') {
      const res = softenClaimText(next.text, 'global:announcement-bar', `messages[${idx}].text`)
      if (res.changes.length > 0) {
        next.text = res.text
        changes.push(...res.changes)
        changed = true
      }
    }
    if (typeof next.highlight === 'string') {
      const res = softenClaimText(next.highlight, 'global:announcement-bar', `messages[${idx}].highlight`)
      if (res.changes.length > 0) {
        next.highlight = res.text
        changes.push(...res.changes)
        changed = true
      }
    }
    return next
  })

  return { patch: changed ? { messages } : {}, changes }
}

const PRODUCT_META_TITLE_UPDATES: Record<string, { metaTitle: string }> = {
  'lovixa-shampoo': { metaTitle: 'Botanical Rosemary Shampoo 200ml | LOVIXA' },
  'lovixa-hair-oil': { metaTitle: '14-Herb Rosemary Hair Oil 100ml | LOVIXA' },
  'lovixa-hair-care-duo': { metaTitle: 'Botanical Shampoo & Hair Oil Duo | LOVIXA' },
}

export function buildProductPhase4Patch(doc: Record<string, any>): Phase4PatchResult {
  const slug = typeof doc.slug === 'string' ? doc.slug.trim() : ''
  const patch: Record<string, any> = {}
  const changes: ClaimReplacementRecord[] = []

  const curSeo = (doc.seo || {}) as Record<string, any>
  const nextSeo = { ...curSeo }
  let seoChanged = false

  const targetMetaTitle = PRODUCT_META_TITLE_UPDATES[slug]?.metaTitle
  if (
    targetMetaTitle &&
    typeof curSeo.metaTitle === 'string' &&
    curSeo.metaTitle.length > 60 &&
    curSeo.metaTitle !== targetMetaTitle
  ) {
    changes.push({
      target: `product:${slug}`,
      field: 'seo.metaTitle',
      before: curSeo.metaTitle,
      after: targetMetaTitle,
    })
    nextSeo.metaTitle = targetMetaTitle
    seoChanged = true
  }

  if (typeof curSeo.canonicalUrl === 'string' && curSeo.canonicalUrl.startsWith('https://lovixacosmetic.com/')) {
    const fixedCanonical = curSeo.canonicalUrl.replace('https://lovixacosmetic.com/', 'https://www.lovixacosmetic.com/')
    changes.push({
      target: `product:${slug}`,
      field: 'seo.canonicalUrl',
      before: curSeo.canonicalUrl,
      after: fixedCanonical,
    })
    nextSeo.canonicalUrl = fixedCanonical
    seoChanged = true
  }

  if (seoChanged) patch.seo = nextSeo

  const legacySoftened = LEGACY_PRODUCT_DATA[slug]

  if (doc.batchResultsHeading === '21-Day Routine & Batch Testing Notes') {
    changes.push({
      target: `product:${slug}`,
      field: 'batchResultsHeading',
      before: doc.batchResultsHeading,
      after: 'Suggested 21-Day Routine',
      evidenceHint: 'Batch testing clinical protocol documentation',
    })
    patch.batchResultsHeading = 'Suggested 21-Day Routine'
  }

  if (doc.batchResultsSource === 'Source: LOVIXA Surat Formulation Lab Notes (2026)') {
    changes.push({
      target: `product:${slug}`,
      field: 'batchResultsSource',
      before: doc.batchResultsSource,
      after: '(cleared)',
      evidenceHint: 'Dated Surat formulation lab test dossier',
    })
    patch.batchResultsSource = ''
  }

  if (
    legacySoftened &&
    Array.isArray(doc.batchResults) &&
    doc.batchResults.some((b: any) => /^Week \d/i.test(String(b?.label || '')))
  ) {
    changes.push({
      target: `product:${slug}`,
      field: 'batchResults',
      before: doc.batchResults.map((b: any) => `${b.label}: ${b.note}`).join(' | '),
      after: legacySoftened.batchResults.map((b) => `${b.label}: ${b.note}`).join(' | '),
      evidenceHint: 'Measured 21-day user panel results',
    })
    patch.batchResults = legacySoftened.batchResults.map((b) => ({ ...b }))
  }

  if (
    slug === 'lovixa-hair-care-duo' &&
    doc.bestFor === 'Full root-to-tip breakage, frizz control & 21-day scalp balance'
  ) {
    changes.push({
      target: `product:${slug}`,
      field: 'bestFor',
      before: doc.bestFor,
      after: legacySoftened.bestFor,
      evidenceHint: 'Controlled breakage / frizz study',
    })
    patch.bestFor = legacySoftened.bestFor
  }

  if (Array.isArray(doc.benefits)) {
    const filtered: any[] = []
    let benefitsChanged = false
    for (let i = 0; i < doc.benefits.length; i++) {
      const b = doc.benefits[i]
      const claim = typeof b?.claim === 'string' ? b.claim : ''
      if (/Balanced scalp-friendly pH formulation/i.test(claim)) {
        changes.push({
          target: `product:${slug}`,
          field: `benefits[${i}].claim`,
          before: claim,
          after: '(removed)',
          evidenceHint: 'Batch pH lab measurement report',
        })
        benefitsChanged = true
        continue
      }
      const res = softenClaimText(claim, `product:${slug}`, `benefits[${i}].claim`)
      if (res.changes.length > 0) {
        changes.push(...res.changes)
        benefitsChanged = true
        filtered.push({ ...b, claim: res.text })
      } else {
        filtered.push(b)
      }
    }
    if (benefitsChanged) patch.benefits = filtered
  }

  return { patch, changes }
}

const BLOG_META_TITLE_UPDATES: Record<string, string> = {
  'the-complete-ayurvedic-hair-ritual-step-by-step': 'Two-Step Ayurvedic Hair Care Routine | LOVIXA',
  'power-of-rosemary-and-14-herbs-scalp-massage': 'Rosemary & 14 Herbs Scalp Oil Guide | LOVIXA',
}

export function buildBlogPostPhase4Patch(doc: Record<string, any>): Phase4PatchResult {
  const slug = typeof doc.slug === 'string' ? doc.slug.trim() : ''
  const patch: Record<string, any> = {}
  const changes: ClaimReplacementRecord[] = []

  const curSeo = (doc.seo || {}) as Record<string, any>
  const targetTitle = BLOG_META_TITLE_UPDATES[slug]
  if (
    targetTitle &&
    typeof curSeo.metaTitle === 'string' &&
    curSeo.metaTitle.length > 60 &&
    curSeo.metaTitle !== targetTitle
  ) {
    changes.push({
      target: `blog-post:${slug}`,
      field: 'seo.metaTitle',
      before: curSeo.metaTitle,
      after: targetTitle,
    })
    patch.seo = { ...curSeo, metaTitle: targetTitle }
  }

  if (
    slug === 'the-complete-ayurvedic-hair-ritual-step-by-step' &&
    (!Array.isArray(doc.howToSteps) || doc.howToSteps.length === 0)
  ) {
    patch.howToSteps = [
      {
        name: 'Pre-Wash Scalp Oiling with Rosemary Hair Oil',
        instruction:
          'Apply 4–5 drops of cold-pressed 14-Herb Rosemary Hair Oil onto the scalp with the comb applicator nozzle, massage gently for 5–10 minutes, and leave on for 20–30 minutes or overnight.',
      },
      {
        name: 'Gentle Cleanse with Rosemary & Methi Dana Shampoo',
        instruction:
          'Wet hair thoroughly, massage a coin-sized amount of LOVIXA Botanical Shampoo into scalp and lengths to lift oil and daily buildup, then rinse cleanly with lukewarm water.',
      },
    ]
  }

  return { patch, changes }
}

export function buildPagePhase4Patch(doc: Record<string, any>): Phase4PatchResult {
  const slug = typeof doc.slug === 'string' ? doc.slug.trim() : ''
  const patch: Record<string, any> = {}
  const changes: ClaimReplacementRecord[] = []

  const curSeo = (doc.seo || {}) as Record<string, any>
  const nextSeo = { ...curSeo }
  let seoChanged = false

  if (slug === 'products') {
    const newTitle = 'Botanical Shampoo & Hair Oil Store | LOVIXA'
    const newDesc =
      'Shop LOVIXA Rosemary & Methi Dana Shampoo (200ml), Rosemary Hair Oil (100ml), and Hair Care Duo online in India.'
    if (curSeo.metaTitle === 'Herbal Hair Care Collection | LOVIXA COSMETIC') {
      changes.push({ target: 'page:products', field: 'seo.metaTitle', before: curSeo.metaTitle, after: newTitle })
      nextSeo.metaTitle = newTitle
      seoChanged = true
    }
    if (typeof curSeo.metaDescription === 'string' && curSeo.metaDescription.length > 155) {
      changes.push({
        target: 'page:products',
        field: 'seo.metaDescription',
        before: curSeo.metaDescription,
        after: newDesc,
      })
      nextSeo.metaDescription = newDesc
      seoChanged = true
    }
  } else if (slug === 'blog') {
    const newTitle = 'Hair Care Journal & Scalp Guides | LOVIXA'
    if (typeof curSeo.metaTitle === 'string' && curSeo.metaTitle.length > 60 && curSeo.metaTitle !== newTitle) {
      changes.push({ target: 'page:blog', field: 'seo.metaTitle', before: curSeo.metaTitle, after: newTitle })
      nextSeo.metaTitle = newTitle
      seoChanged = true
    }
  } else if (slug === 'faq') {
    if (curSeo.metaTitle === 'Frequently Asked Questions — LOVIXA COSMETIC') {
      const newTitle = 'Hair Care & Order FAQs | LOVIXA COSMETIC'
      changes.push({ target: 'page:faq', field: 'seo.metaTitle', before: curSeo.metaTitle, after: newTitle })
      nextSeo.metaTitle = newTitle
      seoChanged = true
    }
  } else if (slug === 'return-refund-policy') {
    if (curSeo.metaTitle === 'Return & Replacement Policy — LOVIXA COSMETIC') {
      const newTitle = 'Transit Replacement Policy | LOVIXA COSMETIC'
      changes.push({
        target: 'page:return-refund-policy',
        field: 'seo.metaTitle',
        before: curSeo.metaTitle,
        after: newTitle,
      })
      nextSeo.metaTitle = newTitle
      seoChanged = true
    }
  } else if (slug === 'terms-conditions') {
    if (curSeo.metaTitle === 'Terms & Conditions — LOVIXA COSMETIC') {
      const newTitle = 'Store Terms of Service | LOVIXA COSMETIC'
      changes.push({ target: 'page:terms-conditions', field: 'seo.metaTitle', before: curSeo.metaTitle, after: newTitle })
      nextSeo.metaTitle = newTitle
      seoChanged = true
    }
  }

  if (seoChanged) patch.seo = nextSeo

  if (Array.isArray(doc.layout)) {
    const nextLayout = doc.layout.map((block: any) => ({ ...block }))
    let layoutChanged = false

    for (let bIdx = 0; bIdx < nextLayout.length; bIdx++) {
      const b = nextLayout[bIdx]

      if (b.blockType === 'heroBanner') {
        if (slug === 'faq' && b.highlightTitle === 'Frequently Asked Questions') {
          changes.push({
            target: 'page:faq',
            field: 'layout[heroBanner].title / highlightTitle',
            before: `${b.title} / ${b.highlightTitle}`,
            after: 'Frequently Asked Questions / Hair Care & Orders',
          })
          b.title = 'Frequently Asked Questions'
          b.highlightTitle = 'Hair Care & Orders'
          layoutChanged = true
        }
        if (slug === 'return-refund-policy' && b.highlightTitle === 'Return & Transit Replacement Policy') {
          changes.push({
            target: 'page:return-refund-policy',
            field: 'layout[heroBanner].title / highlightTitle',
            before: `${b.title} / ${b.highlightTitle}`,
            after: 'Return & Transit Replacement Policy / Damaged Delivery Care',
          })
          b.title = 'Return & Transit Replacement Policy'
          b.highlightTitle = 'Damaged Delivery Care'
          layoutChanged = true
        }
        if (slug === 'terms-conditions' && b.title === 'Terms & Conditions' && !curSeo.metaTitle?.includes('Terms of Service')) {
          b.highlightTitle = 'Store Service Guidelines'
          layoutChanged = true
        }
      }

      if (b.blockType === 'splitStory' && Array.isArray(b.paragraphs)) {
        b.paragraphs = b.paragraphs.map((p: any, pIdx: number) => {
          if (typeof p?.text !== 'string') return p
          const res = softenClaimText(p.text, `page:${slug}`, `layout[${bIdx}].paragraphs[${pIdx}].text`)
          if (res.changes.length > 0) {
            changes.push(...res.changes)
            layoutChanged = true
            return { ...p, text: res.text }
          }
          return p
        })
      }

      if (b.blockType === 'featureGrid' && Array.isArray(b.items)) {
        b.items = b.items.map((item: any, iIdx: number) => {
          if (typeof item?.description !== 'string') return item
          const res = softenClaimText(
            item.description,
            `page:${slug}`,
            `layout[${bIdx}].items[${iIdx}].description`,
          )
          if (res.changes.length > 0) {
            changes.push(...res.changes)
            layoutChanged = true
            return { ...item, description: res.text }
          }
          return item
        })
      }
    }

    // Add AEO QuickSummary right after heroBanner on /about when not present yet
    if (slug === 'about' && !nextLayout.some((b) => b.blockType === 'quickSummary')) {
      const heroIdx = nextLayout.findIndex((b) => b.blockType === 'heroBanner')
      const summaryBlock = {
        blockType: 'quickSummary',
        anchorId: 'in-short',
        eyebrow: 'IN SHORT',
        heading: 'Who Is LOVIXA COSMETIC?',
        summaryText:
          'LOVIXA COSMETIC is an Indian botanical hair care brand operating from Surat, Gujarat. We focus on sulfate-free clarifying shampoo, cold-pressed 14-herb rosemary hair oil, and two-step everyday routines formulated for natural, untreated hair — dispatched across India with transparent ingredient disclosure.',
      }
      if (heroIdx >= 0) {
        nextLayout.splice(heroIdx + 1, 0, summaryBlock)
      } else {
        nextLayout.unshift(summaryBlock)
      }
      layoutChanged = true
    }

    // Add E-E-A-T provenance block on /about before ctaBanner when not present yet
    if (slug === 'about' && !nextLayout.some((b) => b.blockType === 'eeatCredibility')) {
      const ctaIdx = nextLayout.findIndex((b) => b.blockType === 'ctaBanner')
      const eeatBlock = {
        blockType: 'eeatCredibility',
        anchorId: 'provenance',
        eyebrow: 'PROVENANCE & TRANSPARENCY',
        heading: 'Behind Every LOVIXA Bottle',
        founderNote: {
          authorName: '',
          authorRole: '',
          note: 'TODO: Add verified founder/formulator note and photo in Admin.',
        },
        sourcingSummary:
          'Formulated with Rosemary, Methi Dana (fenugreek), Bhringraj, and Amla extracts alongside gentle cleansing surfactants, free from SLS/SLES sulfates, parabens, and mineral oils.',
        manufacturingOrigin:
          'Fulfilled and supported from Punagam, Varachha, Surat, Gujarat (395011), India with transparent contact and WhatsApp concierge guidance.',
        customerOutcomes: [],
      }
      if (ctaIdx >= 0) {
        nextLayout.splice(ctaIdx, 0, eeatBlock)
      } else {
        nextLayout.push(eeatBlock)
      }
      layoutChanged = true
    }

    if (layoutChanged) patch.layout = nextLayout
  }

  return { patch, changes }
}
