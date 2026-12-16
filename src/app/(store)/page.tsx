import type { Metadata } from 'next'
import { LovixaHero } from '@/components/home/LovixaHero'
import { LovixaCollection } from '@/components/home/LovixaCollection'
import { LovixaWhyChoose } from '@/components/home/LovixaWhyChoose'
import { LovixaConcerns } from '@/components/home/LovixaConcerns'
import { LovixaPromoBanner } from '@/components/home/LovixaPromoBanner'
import { LovixaRealExperience } from '@/components/home/LovixaRealExperience'
import { LovixaCategories } from '@/components/home/LovixaCategories'
import { LovixaBrandStory } from '@/components/home/LovixaBrandStory'
import { LovixaFAQ } from '@/components/home/LovixaFAQ'
import { LovixaCommunity } from '@/components/home/LovixaCommunity'
import { EeatCredibilitySection, QuickSummarySection } from '@/components/aeo/AeoSections'
import { LastUpdatedStamp } from '@/components/common/LastUpdatedStamp'
import { JsonLd } from '@/lib/seo/jsonld'
import {
  getStorefrontHomepage,
  getStorefrontProducts,
  getStorefrontSEOSettings,
} from '@/lib/cms/products'
import { resolveHomepageCollectionProducts } from '@/lib/cms/catalog-facets'
import { getStoreSettings } from '@/lib/cms/queries'
import {
  generateOrganizationJsonLd,
  generateWebSiteJsonLd,
  generateWebPageJsonLd,
  generateFaqJsonLd,
  generateBreadcrumbJsonLd,
  generateProductJsonLd,
} from '@/lib/seo/schema'
import {
  DEFAULT_HOME_TITLE,
  DEFAULT_LOGO_PATH,
  DEFAULT_OG_IMAGE_PATH,
  SITE_DESCRIPTION,
  SITE_NAME,
  getCanonicalBaseUrl,
  toAbsoluteMediaUrl,
} from '@/lib/seo-constants'

export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getStorefrontSEOSettings()
  const siteTitle =
    seo.siteTitle && !seo.siteTitle.includes('Coming Soon')
      ? seo.siteTitle
      : DEFAULT_HOME_TITLE
  const siteDescription =
    seo.defaultMetaDescription && !seo.defaultMetaDescription.includes('launching soon')
      ? seo.defaultMetaDescription
      : SITE_DESCRIPTION

  const canonicalUrl = getCanonicalBaseUrl(seo.canonicalBaseUrl)
  const ogImageUrl = toAbsoluteMediaUrl(seo.ogImage || DEFAULT_OG_IMAGE_PATH, canonicalUrl)

  return {
    title: {
      absolute: siteTitle,
    },
    description: siteDescription,
    keywords:
      seo.keywords ||
      'LOVIXA, LOVIXA cosmetic, herbal shampoo, rosemary methi dana shampoo, rosemary hair oil, hair care duo, ayurvedic hair care India',
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: siteTitle,
      description: siteDescription,
      url: canonicalUrl,
      siteName: SITE_NAME,
      type: 'website',
      locale: 'en_IN',
      images: [
        {
          url: ogImageUrl,
          secureUrl: ogImageUrl.startsWith('https://') ? ogImageUrl : undefined,
          width: 1200,
          height: 630,
          alt: 'LOVIXA COSMETIC Herbal Shampoo & Hair Oil Collection',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: siteTitle,
      description: siteDescription,
      images: [ogImageUrl],
    },
    ...(seo.googleVerification || seo.bingVerification
      ? {
          verification: {
            ...(seo.googleVerification ? { google: seo.googleVerification } : {}),
            ...(seo.bingVerification ? { other: { 'msvalidate.01': [seo.bingVerification] } } : {}),
          },
        }
      : {}),
  }
}

export default async function HomePage() {
  const [homepageData, products, seo, storeSettings] = await Promise.all([
    getStorefrontHomepage(),
    getStorefrontProducts({ limit: 4 }),
    getStorefrontSEOSettings(),
    getStoreSettings(),
  ])

  interface StoreSettingsInfo {
    socialLinks?: Array<{ url?: string | null }> | null
    whatsappCheckout?: { businessNumber?: string | null } | null
    contact?: { whatsappNumber?: string | null; email?: string | null; phone?: string | null } | null
    branding?: { logo?: { url?: string | null } | string | null; logoUrl?: string | null } | null
  }
  const typedStoreSettings = (storeSettings || {}) as StoreSettingsInfo

  const canonicalBase = getCanonicalBaseUrl(seo.canonicalBaseUrl)
  const cmsLogoUrl =
    (typedStoreSettings.branding?.logo &&
    typeof typedStoreSettings.branding.logo === 'object' &&
    typeof typedStoreSettings.branding.logo.url === 'string'
      ? typedStoreSettings.branding.logo.url
      : null) ||
    typedStoreSettings.branding?.logoUrl ||
    DEFAULT_LOGO_PATH

  const socialLinks: string[] = []
  if (seo.organization?.instagramUrl) socialLinks.push(seo.organization.instagramUrl)
  if (seo.organization?.facebookUrl) socialLinks.push(seo.organization.facebookUrl)
  if (Array.isArray(typedStoreSettings.socialLinks)) {
    for (const s of typedStoreSettings.socialLinks) {
      if (s?.url) socialLinks.push(s.url)
    }
  }
  const whatsappNum =
    typedStoreSettings.whatsappCheckout?.businessNumber ||
    typedStoreSettings.contact?.whatsappNumber
  if (whatsappNum) {
    const cleanWa = String(whatsappNum).replace(/[^0-9]/g, '')
    if (cleanWa) socialLinks.push(`https://wa.me/${cleanWa}`)
  }

  const resolvedTitle =
    seo.siteTitle && !seo.siteTitle.includes('Coming Soon')
      ? seo.siteTitle
      : DEFAULT_HOME_TITLE
  const resolvedDescription =
    seo.defaultMetaDescription && !seo.defaultMetaDescription.includes('launching soon')
      ? seo.defaultMetaDescription
      : SITE_DESCRIPTION

  const organizationJsonLd = generateOrganizationJsonLd({
    name: seo.organization?.name || SITE_NAME,
    legalName: seo.organization?.legalName || undefined,
    url: canonicalBase,
    logo: cmsLogoUrl,
    contactEmail: seo.organization?.contactEmail || typedStoreSettings.contact?.email || 'lovixacosmetic@gmail.com',
    contactPhone: seo.organization?.contactPhone || typedStoreSettings.contact?.phone || '+91 97124 60509',
    streetAddress: seo.organization?.streetAddress || undefined,
    addressLocality: seo.organization?.addressLocality || undefined,
    addressRegion: seo.organization?.addressRegion || undefined,
    postalCode: seo.organization?.postalCode || undefined,
    addressCountry: seo.organization?.addressCountry || 'IN',
    ...(socialLinks.length > 0 ? { socialLinks } : {}),
  })
  const websiteJsonLd = generateWebSiteJsonLd({
    url: canonicalBase,
    name: seo.organization?.name || SITE_NAME,
  })
  const webPageJsonLd = generateWebPageJsonLd({
    name: resolvedTitle,
    description: resolvedDescription,
    url: canonicalBase,
    type: 'WebPage',
    image: seo.ogImage || DEFAULT_OG_IMAGE_PATH,
    ...(homepageData.updatedAt ? { dateModified: homepageData.updatedAt } : {}),
  })
  const faqJsonLd =
    homepageData.faqs?.items && homepageData.faqs.items.length > 0
      ? generateFaqJsonLd(homepageData.faqs.items)
      : null

  const breadcrumbJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', item: '/' },
  ])

  const collectionProducts = resolveHomepageCollectionProducts(
    homepageData.featuredProducts,
    products,
  )

  const schemaProducts =
    collectionProducts && collectionProducts.length > 0
      ? collectionProducts.slice(0, 3)
      : [
          {
            title: 'LOVIXA Rosemary & Methi Dana Shampoo – 200ml',
            shortDescription:
              'Sulfate-free Ayurvedic shampoo with Rosemary and Methi Dana for gentle scalp cleansing and natural hair wellness.',
            image: '/images/lovixa-shampoo.jpg',
            slug: 'lovixa-shampoo',
            sku: 'LVX-SHMP-200',
            price: 399,
          },
          {
            title: 'LOVIXA Rosemary Hair Oil – 100ml',
            shortDescription:
              '14-herb cold-pressed Ayurvedic Rosemary hair oil for root nourishment, frizz control, and reduced breakage.',
            image: '/images/lovixa-hairoil.jpg',
            slug: 'lovixa-hair-oil',
            sku: 'LVX-OIL-100',
            price: 299,
          },
          {
            title: 'LOVIXA Hair Care Duo – Shampoo + Hair Oil',
            shortDescription:
              'Complete 2-step botanical hair wellness set combining 200ml Shampoo and 100ml cold-pressed Hair Oil.',
            image: '/images/lovixa-duo.jpg',
            slug: 'lovixa-hair-care-duo',
            sku: 'LVX-DUO-300',
            price: 649,
          },
        ]

  const productJsonLdList = schemaProducts.map((p) =>
    generateProductJsonLd({
      title: p.title,
      description: p.shortDescription || p.title,
      images: p.image ? [p.image] : ['/images/lovixa-og.jpg'],
      sku: p.sku || p.slug,
      price: p.price,
      currency: 'INR',
      availability: 'InStock',
      brandName: seo.organization?.name || SITE_NAME,
      url: `/products/${p.slug}`,
    }),
  )

  return (
    <div className="bg-[#FBF6F8] min-h-screen">
      <JsonLd
        data={[
          organizationJsonLd,
          websiteJsonLd,
          webPageJsonLd,
          breadcrumbJsonLd,
          ...productJsonLdList,
          faqJsonLd,
        ]}
      />

      {/* 01. HERO BANNER — Dynamic CMS hero carousel */}
      <LovixaHero slides={homepageData.heroSlides} trustPillars={homepageData.heroTrustPillars} />

      {/* 01B. AEO DIRECT SUMMARY ANSWER */}
      {homepageData.quickSummary?.enabled !== false && (
        <QuickSummarySection
          anchorId="in-short"
          eyebrow={homepageData.quickSummary?.eyebrow}
          heading={homepageData.quickSummary?.heading}
          summaryText={homepageData.quickSummary?.summaryText}
        />
      )}

      {/* 02. TOP HAIRCARE PICKS — Dynamic top picks from CMS */}
      <LovixaCollection products={collectionProducts} section={homepageData.collectionSection} />

      {/* 03. WHY LOVIXA? — Botanical Science & Conscious Formulation */}
      <LovixaWhyChoose data={homepageData.whyChooseUs} />

      {/* 04. SOLVE YOUR CONCERN — Target Hair Care & Scalp Concerns */}
      <LovixaConcerns data={homepageData.concernsSection} />

      {/* 05. COMBO BUNDLE DEAL — Signature 1 + 1 Hair Care Routine Kit */}
      <LovixaPromoBanner data={homepageData.promoBanner} />

      {/* 06. REAL EXPERIENCE — Consented Customer Reels & Community (Hidden when empty) */}
      <LovixaRealExperience data={homepageData.realExperience} />

      {/* 07. BEYOND ONE KIND OF CARE — Category Pedestals */}
      <LovixaCategories data={homepageData.categoryPedestals} />

      {/* 08. THE LOVIXA PHILOSOPHY — Brand Story & Trust Badges */}
      <LovixaBrandStory data={homepageData.brandStory} />

      {/* 08B. E-E-A-T PROVENANCE & ORIGIN */}
      <EeatCredibilitySection
        anchorId="provenance"
        heading={homepageData.eeatSection?.heading}
        founderName={homepageData.eeatSection?.founderName}
        founderRole={homepageData.eeatSection?.founderRole}
        founderNote={homepageData.eeatSection?.founderNote}
        sourcingSummary={homepageData.eeatSection?.sourcingNote}
        manufacturingOrigin={homepageData.eeatSection?.manufacturingNote}
      />

      {/* 09. FAQ SECTION — Customer Care & Hair Routine Guidance */}
      <LovixaFAQ data={homepageData.faqs} />

      {/* 10. COMMUNITY & VIP CLUB — Instagram Lookbook + 15% VIP Club */}
      <LovixaCommunity data={homepageData.community} />

      {homepageData.updatedAt && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6 text-right">
          <LastUpdatedStamp date={homepageData.updatedAt} />
        </div>
      )}
    </div>
  )
}
