import React from 'react'
import Link from 'next/link'
import { CompatImage as Image } from '@/components/common/CompatImage'
import { ArrowRight, Award, Heart, Leaf, Mail, ShieldCheck, Sparkles } from 'lucide-react'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { PageHeaderBanner, type BreadcrumbItem } from '@/components/common/PageHeaderBanner'
import { PolicyNavigation } from '@/components/common/PolicyNavigation'
import { JoinLovixaFamily } from '@/components/common/JoinLovixaFamily'
import { ContactFormClient } from '@/components/forms/ContactFormClient'
import { FaqAccordionBlockView, type FaqCategoryTab } from '@/components/blocks/FaqAccordionBlockView'
import {
  AudienceFitSection,
  ComparisonTableSection,
  DefinitionBoxSection,
  EeatCredibilitySection,
  QuickSummarySection,
  StructuredListSection,
} from '@/components/aeo/AeoSections'
import { getMediaUrl } from '@/utils/getMediaUrl'
import { hasRichTextContent, type PageBlockData, type PageDocument } from '@/lib/cms/pages-utils'
import { isValidCmsHref } from '@/lib/cms/validate-link'

const ICON_MAP = {
  leaf: Leaf,
  shield: ShieldCheck,
  sparkles: Sparkles,
  heart: Heart,
  award: Award,
} as const

function resolveMediaSrc(
  upload: unknown,
  fallbackUrl: unknown,
  defaultUrl: string,
  preferredSize?: 'thumbnail' | 'card' | 'hero',
): string {
  const sized = getMediaUrl(upload as Parameters<typeof getMediaUrl>[0], preferredSize)
  if (sized) {
    return sized
  }
  if (typeof fallbackUrl === 'string' && isValidCmsHref(fallbackUrl)) {
    return fallbackUrl.trim()
  }
  return defaultUrl
}

function safeHref(link: unknown, fallback = '/products'): string {
  if (typeof link === 'string' && isValidCmsHref(link)) {
    return link.trim()
  }
  return fallback
}

function asString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value : undefined
}

function renderSingleBlock(block: PageBlockData, idx: number, pageTitle?: string) {
  if (!block || typeof block !== 'object' || typeof block.blockType !== 'string') {
    return null
  }

  const anchorId = asString(block.anchorId)
  const key = asString(block.id) || `${block.blockType}-${anchorId || idx}`

  switch (block.blockType) {
    case 'heroBanner': {
      const title = asString(block.title) || pageTitle || 'LOVIXA COSMETIC'
      const breadcrumbLabel = asString(block.breadcrumbLabel) || title
      const parentBreadcrumbLabel = asString(block.parentBreadcrumbLabel)
      const parentBreadcrumbLink = asString(block.parentBreadcrumbLink)
      const breadcrumbs: BreadcrumbItem[] = parentBreadcrumbLabel
        ? [
            {
              label: parentBreadcrumbLabel,
              ...(parentBreadcrumbLink ? { href: safeHref(parentBreadcrumbLink, '/') } : {}),
            },
            { label: breadcrumbLabel },
          ]
        : [{ label: breadcrumbLabel }]
      const imageSrc = resolveMediaSrc(block.image, block.imageUrl, '/images/lovixa-story.jpg', 'hero')
      const imageAlt = asString(block.imageAlt) || title
      const primaryBtnText = asString(block.primaryButtonText)
      const secondaryBtnText = asString(block.secondaryButtonText)

      return (
        <div key={key} id={anchorId} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <PageHeaderBanner
            breadcrumbs={breadcrumbs}
            badge={asString(block.badge)}
            title={title}
            highlightTitle={asString(block.highlightTitle)}
            subtitle={asString(block.subtitle)}
            imageSrc={imageSrc}
            imageAlt={imageAlt}
            priority={idx === 0}
          />
          {(primaryBtnText || secondaryBtnText) && (
            <div className="flex flex-wrap gap-3 -mt-2 mb-4">
              {primaryBtnText && (
                <Link
                  href={safeHref(block.primaryButtonLink, '/products')}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#6B2D5C] hover:bg-[#562349] text-white text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors shadow-sm font-sans"
                >
                  <span>{primaryBtnText}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
              {secondaryBtnText && (
                <Link
                  href={safeHref(block.secondaryButtonLink, '/contact')}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-white hover:bg-[#FBF6F8] text-[#2B1822] border border-[#E8C4D4]/60 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors font-sans"
                >
                  <span>{secondaryBtnText}</span>
                </Link>
              )}
            </div>
          )}
        </div>
      )
    }

    case 'richText': {
      const variant = block.variant === 'editorial' ? 'editorial' : 'card'
      const eyebrow = asString(block.eyebrow)
      const heading = asString(block.heading)
      const subheading = asString(block.subheading)
      const buttonText = asString(block.buttonText)
      const hasRich = hasRichTextContent(block.content)

      if (variant === 'editorial') {
        return (
          <section key={key} id={anchorId} className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div className="text-center space-y-6">
              {eyebrow && (
                <span className="text-xs uppercase tracking-widest text-[#6B2D5C] font-medium font-sans">
                  {eyebrow}
                </span>
              )}
              {heading && (
                <h2 className="font-sans font-bold text-3xl sm:text-4xl lg:text-5xl text-[#2B1822] tracking-tight leading-tight max-w-3xl mx-auto">
                  {heading}
                </h2>
              )}
              <div className="w-16 h-px bg-[#6B2D5C] mx-auto" />
              {subheading && (
                <p className="text-base sm:text-lg text-[#2B1822]/75 leading-relaxed max-w-2xl mx-auto font-sans">
                  {subheading}
                </p>
              )}
              {hasRich && (
                <div className="prose prose-stone max-w-2xl mx-auto text-left font-sans">
                  <RichText data={block.content as any} />
                </div>
              )}
              {buttonText && (
                <div className="pt-2">
                  <Link
                    href={safeHref(block.buttonLink, '/products')}
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#6B2D5C] hover:bg-[#562349] text-white text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors shadow-sm font-sans"
                  >
                    <span>{buttonText}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </div>
          </section>
        )
      }

      if (!eyebrow && !heading && !subheading && !hasRich && !buttonText) {
        return null
      }

      return (
        <section key={key} id={anchorId} className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-white rounded-2xl border border-[#E8C4D4]/60 p-8 sm:p-12 shadow-xs prose prose-stone max-w-none font-sans">
            {eyebrow && (
              <span className="text-xs uppercase tracking-widest text-[#6B2D5C] font-bold block mb-2 not-prose">
                {eyebrow}
              </span>
            )}
            {heading && <h2 className="text-2xl font-bold text-[#2B1822] mb-4">{heading}</h2>}
            {subheading && <p className="text-[#2B1822]/75 leading-relaxed">{subheading}</p>}
            {hasRich && <RichText data={block.content as any} />}
            {buttonText && (
              <div className="pt-4 not-prose">
                <Link
                  href={safeHref(block.buttonLink, '/products')}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#6B2D5C] hover:bg-[#562349] text-white text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors shadow-sm font-sans"
                >
                  <span>{buttonText}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        </section>
      )
    }

    case 'splitStory': {
      const storyImg = resolveMediaSrc(block.image, block.imageUrl, '/images/about-follower.webp', 'card')
      const imageAlt = asString(block.imageAlt) || asString(block.heading) || 'LOVIXA Lifestyle & Self-Care'
      const imageRight = block.imagePosition === 'right'
      const paragraphs = Array.isArray(block.paragraphs) ? block.paragraphs : []
      const primaryBtn = asString(block.primaryButtonText)
      const secondaryBtn = asString(block.secondaryButtonText)

      return (
        <section key={key} id={anchorId} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
          <div className="bg-[#E8C4D4]/20 rounded-3xl p-8 sm:p-14 lg:p-16 border border-[#E8C4D4]/50">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <div
                className={`lg:col-span-5 relative aspect-[4/5] rounded-2xl overflow-hidden shadow-sm border border-[#E8C4D4]/40 bg-white ${
                  imageRight ? 'lg:order-2' : ''
                }`}
              >
                <Image
                  src={storyImg}
                  alt={imageAlt}
                  fill
                  className="object-cover object-top"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />
              </div>

              <div className={`lg:col-span-7 space-y-6 ${imageRight ? 'lg:order-1' : ''}`}>
                {asString(block.badge) && (
                  <span className="text-xs font-bold uppercase tracking-widest text-[#6B2D5C] font-sans">
                    {asString(block.badge)}
                  </span>
                )}
                {asString(block.heading) && (
                  <h3 className="font-sans font-bold text-2xl sm:text-3xl lg:text-4xl text-[#2B1822] tracking-tight leading-snug">
                    {asString(block.heading)}
                  </h3>
                )}
                {paragraphs.map((p, pIdx) => {
                  const text =
                    p && typeof p === 'object' && 'text' in p
                      ? asString((p as { text?: unknown }).text)
                      : undefined
                  if (!text) return null
                  return (
                    <p
                      key={
                        (p && typeof p === 'object' && 'id' in p && asString((p as { id?: unknown }).id)) ||
                        pIdx
                      }
                      className="text-sm sm:text-base text-[#2B1822]/75 leading-relaxed font-sans"
                    >
                      {text}
                    </p>
                  )
                })}

                {(primaryBtn || secondaryBtn) && (
                  <div className="pt-4 flex flex-wrap gap-4">
                    {primaryBtn && (
                      <Link
                        href={safeHref(block.primaryButtonLink, '/products')}
                        prefetch={true}
                        scroll={true}
                        className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#6B2D5C] hover:bg-[#562349] text-white text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors shadow-sm font-sans"
                      >
                        <span>{primaryBtn}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    )}
                    {secondaryBtn && (
                      <Link
                        href={safeHref(block.secondaryButtonLink, '/contact')}
                        prefetch={true}
                        scroll={true}
                        className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-white hover:bg-[#FBF6F8] text-[#2B1822] border border-[#E8C4D4]/60 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors font-sans"
                      >
                        <span>{secondaryBtn}</span>
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )
    }

    case 'featureGrid': {
      const items = Array.isArray(block.items) ? block.items : []
      if (items.length === 0) return null

      const variant = block.variant === 'compact' ? 'compact' : 'pillars'
      const badge = asString(block.badge)
      const heading = asString(block.heading)
      const subtitle = asString(block.subtitle)

      if (variant === 'compact') {
        return (
          <section key={key} id={anchorId} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
            {(badge || heading || subtitle) && (
              <div className="text-center max-w-2xl mx-auto space-y-2">
                {badge && (
                  <span className="text-xs font-bold uppercase tracking-widest text-[#6B2D5C] font-sans">
                    {badge}
                  </span>
                )}
                {heading && (
                  <h2 className="font-sans font-bold text-2xl sm:text-3xl text-[#2B1822] tracking-tight">
                    {heading}
                  </h2>
                )}
                {subtitle && (
                  <p className="text-xs sm:text-sm text-[#2B1822]/70 font-sans">{subtitle}</p>
                )}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {items.map((item, itemIdx) => {
                const record = (item || {}) as Record<string, unknown>
                const title = asString(record.title) || ''
                const desc = asString(record.description) || ''
                const linkText = asString(record.linkText)
                const iconKey = typeof record.iconType === 'string' ? record.iconType : 'none'
                const Icon = iconKey !== 'none' ? ICON_MAP[iconKey as keyof typeof ICON_MAP] : undefined
                return (
                  <div
                    key={asString(record.id) || title || itemIdx}
                    className="bg-white rounded-2xl border border-[#E8C4D4]/60 p-6 space-y-2 shadow-2xs"
                  >
                    {Icon && (
                      <div className="w-10 h-10 rounded-xl bg-[#FBF6F8] border border-[#E8C4D4]/50 flex items-center justify-center text-[#6B2D5C] mb-2">
                        <Icon className="w-5 h-5" />
                      </div>
                    )}
                    <h4 className="font-sans font-bold text-base text-[#2B1822]">{title}</h4>
                    <p className="text-xs sm:text-sm text-[#2B1822]/70 leading-relaxed font-sans">
                      {desc}
                    </p>
                    {linkText && (
                      <Link
                        href={safeHref(record.linkUrl, '/products')}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#6B2D5C] hover:underline pt-1"
                      >
                        <span>{linkText}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )
      }

      return (
        <section key={key} id={anchorId} className="bg-white border-y border-[#E8C4D4]/40 py-16 sm:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {(badge || heading || subtitle) && (
              <div className="text-center max-w-2xl mx-auto space-y-3">
                {badge && (
                  <span className="text-xs font-bold uppercase tracking-widest text-[#6B2D5C] font-sans">
                    {badge}
                  </span>
                )}
                {heading && (
                  <h2 className="font-sans font-bold text-2xl sm:text-3xl lg:text-4xl text-[#2B1822] tracking-tight">
                    {heading}
                  </h2>
                )}
                {subtitle && (
                  <p className="text-xs sm:text-sm text-[#2B1822]/70 font-sans">{subtitle}</p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {items.map((item, itemIdx) => {
                const record = (item || {}) as Record<string, unknown>
                const title = asString(record.title) || ''
                const desc = asString(record.description) || ''
                const linkText = asString(record.linkText)
                const iconKey = typeof record.iconType === 'string' ? record.iconType : 'leaf'
                const Icon =
                  iconKey === 'none'
                    ? null
                    : ICON_MAP[iconKey as keyof typeof ICON_MAP] || Leaf
                return (
                  <div
                    key={asString(record.id) || title || itemIdx}
                    className="bg-white rounded-2xl border border-[#E8C4D4]/60 p-7 flex flex-col space-y-4 hover:border-[#6B2D5C]/40 hover:shadow-sm transition-all"
                  >
                    {Icon && (
                      <div className="w-12 h-12 rounded-xl bg-[#FBF6F8] border border-[#E8C4D4]/50 flex items-center justify-center text-[#6B2D5C] shadow-2xs">
                        <Icon className="w-5 h-5" />
                      </div>
                    )}
                    <h3 className="font-sans font-bold text-base sm:text-lg text-[#2B1822]">
                      {title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#2B1822]/70 leading-relaxed font-sans">
                      {desc}
                    </p>
                    {linkText && (
                      <Link
                        href={safeHref(record.linkUrl, '/products')}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#6B2D5C] hover:underline mt-auto pt-1"
                      >
                        <span>{linkText}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )
    }

    case 'policySections': {
      const sections = Array.isArray(block.sections) ? block.sections : []
      const heading = asString(block.heading)
      const lastUpdated = asString(block.lastUpdated)
      const showPolicyNav = block.showPolicyNavigation === true
      const variant =
        block.variant === 'cards' ? 'cards' : block.variant === 'accent' ? 'accent' : 'clean'

      if (sections.length === 0 && !lastUpdated && !heading && !showPolicyNav) {
        return null
      }

      if (variant === 'cards') {
        return (
          <section key={key} id={anchorId} className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
            {lastUpdated && (
              <div className="border-b border-[#E8C4D4]/60 pb-4">
                <p className="text-xs text-[#2B1822]/75 font-sans">Last Updated: {lastUpdated}</p>
              </div>
            )}
            {heading && (
              <h2 className="text-2xl font-sans font-bold text-[#2B1822]">{heading}</h2>
            )}
            {sections.map((sec, sIdx) => {
              const record = (sec || {}) as Record<string, unknown>
              const secHeading = asString(record.heading) || ''
              const secContent = asString(record.content) || ''
              return (
                <div
                  key={asString(record.id) || secHeading || sIdx}
                  className="bg-white rounded-2xl border border-[#E8C4D4]/60 p-6 sm:p-8 space-y-3 shadow-2xs"
                >
                  <h3 className="text-xl font-sans font-bold text-[#2B1822]">{secHeading}</h3>
                  <div className="text-sm sm:text-base text-[#2B1822]/75 whitespace-pre-line leading-relaxed font-sans">
                    {secContent}
                  </div>
                </div>
              )
            })}
            {showPolicyNav && <PolicyNavigation />}
          </section>
        )
      }

      return (
        <section key={key} id={anchorId} className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 pt-2 pb-10">
          {lastUpdated && (
            <div className="space-y-1 border-b border-[#E8C4D4]/60 pb-6">
              <p className="text-xs text-[#2B1822]/75 font-sans">
                Last Updated: {lastUpdated}
              </p>
            </div>
          )}
          {heading && (
            <h2 className="text-2xl font-sans font-bold text-[#2B1822]">{heading}</h2>
          )}
          {sections.length > 0 && (
            <div className="space-y-8 text-sm sm:text-base text-[#2B1822]/80 leading-relaxed font-sans">
              {sections.map((sec, sIdx) => {
                const record = (sec || {}) as Record<string, unknown>
                const secHeading = asString(record.heading) || ''
                const secContent = asString(record.content) || ''
                if (variant === 'accent') {
                  return (
                    <section key={asString(record.id) || secHeading || sIdx} className="space-y-3">
                      <h2 className="text-lg sm:text-xl font-sans font-bold text-[#2B1822] flex items-baseline gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#6B2D5C] shrink-0" />
                        <span>{secHeading}</span>
                      </h2>
                      <p className="whitespace-pre-line leading-relaxed text-[#2B1822]/75 pl-4 sm:pl-5 border-l-2 border-[#E8C4D4]/40 font-sans">
                        {secContent}
                      </p>
                    </section>
                  )
                }
                return (
                  <section key={asString(record.id) || secHeading || sIdx} className="space-y-3">
                    <h2 className="text-xl font-sans font-bold text-[#2B1822]">{secHeading}</h2>
                    <div className="space-y-2 text-[#2B1822]/75 whitespace-pre-line">
                      {secContent}
                    </div>
                  </section>
                )
              })}
            </div>
          )}
          {showPolicyNav && <PolicyNavigation />}
        </section>
      )
    }

    case 'faqAccordion': {
      const items = Array.isArray(block.items) ? block.items : []
      if (items.length === 0) return null
      const normalizedItems = items.map((item) => {
        const record = (item || {}) as Record<string, unknown>
        return {
          id: asString(record.id),
          question: asString(record.question) || '',
          answer: asString(record.answer) || '',
          category: asString(record.category) || 'all',
        }
      })
      const categories: FaqCategoryTab[] | undefined = Array.isArray(block.categories)
        ? block.categories
            .map((c) => {
              const rec = (c || {}) as Record<string, unknown>
              const value = asString(rec.value)
              const label = asString(rec.label)
              return value && label ? { value, label } : null
            })
            .filter((x): x is FaqCategoryTab => Boolean(x))
        : undefined

      return (
        <FaqAccordionBlockView
          key={key}
          anchorId={anchorId}
          eyebrow={asString(block.eyebrow)}
          heading={asString(block.heading)}
          subtitle={asString(block.subtitle)}
          enableCategoryFilter={block.enableCategoryFilter !== false}
          categories={categories}
          items={normalizedItems}
        />
      )
    }

    case 'contactSection': {
      const syntheticPage: PageDocument = {
        id: key,
        title: pageTitle || 'Contact Us',
        slug: 'contact',
        contactInfo: {
          phone: asString(block.phone),
          supportHours: asString(block.supportHours),
          email: asString(block.email),
          emailNote: asString(block.emailNote),
          address: asString(block.address),
          whatsappNumber: asString(block.whatsappNumber),
          introSubtitle: asString(block.introSubtitle),
          socialLinks: Array.isArray(block.socialLinks)
            ? (block.socialLinks as NonNullable<PageDocument['contactInfo']>['socialLinks'])
            : undefined,
        },
      }
      return (
        <div key={key} id={anchorId}>
          <ContactFormClient
            page={syntheticPage}
            showHeaderBanner={false}
            showNewsletter={false}
            sectionConfig={{
              heading: asString(block.heading),
              submitButtonLabel: asString(block.submitButtonLabel),
              introSubtitle: asString(block.introSubtitle),
              phone: asString(block.phone),
              supportHours: asString(block.supportHours),
              email: asString(block.email),
              emailNote: asString(block.emailNote),
              address: asString(block.address),
              whatsappNumber: asString(block.whatsappNumber),
              whatsappCardHeading: asString(block.whatsappCardHeading),
              whatsappCardSubtitle: asString(block.whatsappCardSubtitle),
              whatsappButtonLabel: asString(block.whatsappButtonLabel),
              mapEyebrow: asString(block.mapEyebrow),
              mapHeading: asString(block.mapHeading),
              mapButtonLabel: asString(block.mapButtonLabel),
              showcaseImage: block.showcaseImage,
              showcaseImageUrl: asString(block.showcaseImageUrl),
              showcaseImageAlt: asString(block.showcaseImageAlt),
              socialLinks: syntheticPage.contactInfo?.socialLinks,
            }}
          />
        </div>
      )
    }

    case 'newsletter': {
      return (
        <div key={key} id={anchorId}>
          <JoinLovixaFamily
            heading={asString(block.heading)}
            subheading={asString(block.subheading)}
            emailPlaceholder={asString(block.emailPlaceholder)}
            buttonText={asString(block.buttonText)}
          />
        </div>
      )
    }

    case 'showcaseBanner': {
      const showcaseImg = resolveMediaSrc(block.image, block.imageUrl, '/images/about-all-products.webp', 'hero')
      const imageAlt = asString(block.imageAlt) || 'LOVIXA Botanical Formulations Showcase'
      const heading = asString(block.heading)
      const subheading = asString(block.subheading)
      const buttonText = asString(block.buttonText)

      return (
        <section key={key} id={anchorId} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          {(heading || subheading) && (
            <div className="text-center max-w-2xl mx-auto space-y-3 mb-10">
              {heading && (
                <h2 className="font-sans font-bold text-2xl sm:text-3xl text-[#2B1822] tracking-tight">
                  {heading}
                </h2>
              )}
              {subheading && (
                <p className="text-xs sm:text-sm text-[#2B1822]/70 font-sans">{subheading}</p>
              )}
            </div>
          )}
          <div className="relative w-full max-w-5xl mx-auto aspect-[3/2] rounded-3xl overflow-hidden shadow-sm border border-[#E8C4D4]/50 bg-[#F9EFF4]">
            <Image
              src={showcaseImg}
              alt={imageAlt}
              fill
              className="object-cover"
              sizes="(max-width: 1280px) 100vw, 1024px"
            />
          </div>
          {buttonText && (
            <div className="text-center mt-8">
              <Link
                href={safeHref(block.buttonLink, '/products')}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#6B2D5C] hover:bg-[#562349] text-white text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors shadow-sm font-sans"
              >
                <span>{buttonText}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </section>
      )
    }

    case 'ctaBanner': {
      const badge = asString(block.badge)
      const heading = asString(block.heading)
      const subtitle = asString(block.subtitle)
      const buttonText = asString(block.buttonText) || 'Contact Concierge'
      const buttonLink = safeHref(block.buttonLink, '/contact')
      const secondaryButtonText = asString(block.secondaryButtonText)
      const isCompact = block.variant === 'compact'
      const showPolicyNav = block.showPolicyNavigation === true

      if (isCompact) {
        const isMailLink = buttonLink.startsWith('mailto:')
        return (
          <section key={key} id={anchorId} className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-10 space-y-10">
            <div className="p-8 sm:p-10 rounded-3xl bg-[#E8C4D4]/25 border border-[#E8C4D4]/70 text-center space-y-4">
              {badge && (
                <span className="text-xs uppercase tracking-widest text-[#6B2D5C] font-bold font-sans">
                  {badge}
                </span>
              )}
              {heading && (
                <h2 className="font-sans font-bold text-xl sm:text-2xl text-[#2B1822]">
                  {heading}
                </h2>
              )}
              {subtitle && (
                <p className="text-xs sm:text-sm text-[#2B1822]/75 font-sans max-w-md mx-auto">
                  {subtitle}
                </p>
              )}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                {isMailLink ? (
                  <a href={buttonLink} className="btn-primary !py-2.5 !px-6">
                    <Mail className="w-4 h-4 text-[#E8C4D4]" />
                    <span>{buttonText}</span>
                  </a>
                ) : (
                  <Link href={buttonLink} prefetch={true} scroll={true} className="btn-primary !py-2.5 !px-6">
                    <span>{buttonText}</span>
                  </Link>
                )}
                {secondaryButtonText && (
                  <Link
                    href={safeHref(block.secondaryButtonLink, '/contact')}
                    prefetch={true}
                    scroll={true}
                    className="btn-secondary !py-2.5 !px-6"
                  >
                    <span>{secondaryButtonText}</span>
                  </Link>
                )}
              </div>
            </div>
            {showPolicyNav && <PolicyNavigation />}
          </section>
        )
      }

      return (
        <section key={key} id={anchorId} className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 sm:pb-28 text-center">
          <div className="bg-[#E8C4D4]/25 border border-[#E8C4D4]/60 rounded-3xl p-10 sm:p-14 space-y-6">
            {badge && (
              <span className="text-xs uppercase tracking-widest text-[#6B2D5C] font-bold font-sans">
                {badge}
              </span>
            )}
            {heading && (
              <h2 className="font-sans font-bold text-2xl sm:text-3xl lg:text-4xl text-[#2B1822] tracking-tight">
                {heading}
              </h2>
            )}
            {subtitle && (
              <p className="text-xs sm:text-sm text-[#2B1822]/70 max-w-xl mx-auto font-sans leading-relaxed">
                {subtitle}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href={buttonLink}
                prefetch={true}
                scroll={true}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#6B2D5C] hover:bg-[#562349] text-white text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors shadow-sm font-sans"
              >
                <span>{buttonText}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              {secondaryButtonText && (
                <Link
                  href={safeHref(block.secondaryButtonLink, '/products')}
                  prefetch={true}
                  scroll={true}
                  className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-white hover:bg-[#FBF6F8] text-[#2B1822] border border-[#E8C4D4]/60 text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors font-sans"
                >
                  <span>{secondaryButtonText}</span>
                </Link>
              )}
            </div>
          </div>
          {showPolicyNav && (
            <div className="text-left mt-10">
              <PolicyNavigation />
            </div>
          )}
        </section>
      )
    }

    case 'quickSummary': {
      const highlights = Array.isArray(block.highlights)
        ? (block.highlights as Array<{ text?: string | null }>)
        : undefined
      return (
        <QuickSummarySection
          key={key}
          anchorId={anchorId}
          eyebrow={asString(block.eyebrow)}
          heading={asString(block.heading)}
          summaryText={asString(block.summaryText)}
          highlights={highlights}
        />
      )
    }

    case 'definitionBox': {
      return (
        <DefinitionBoxSection
          key={key}
          anchorId={anchorId}
          eyebrow={asString(block.eyebrow)}
          termHeading={asString(block.termHeading)}
          definition={asString(block.definition)}
          contextNote={asString(block.contextNote)}
        />
      )
    }

    case 'structuredList': {
      const rawItems = Array.isArray(block.items) ? block.items : []
      const items = rawItems
        .map((item) => {
          const rec = (item || {}) as Record<string, unknown>
          const title = asString(rec.title)
          if (!title) return null
          return { title, description: asString(rec.description) }
        })
        .filter((x): x is { title: string; description: string | undefined } => Boolean(x))
      const listType =
        block.listType === 'steps' || block.listType === 'checklist' ? block.listType : 'bullets'
      return (
        <StructuredListSection
          key={key}
          anchorId={anchorId}
          listType={listType}
          eyebrow={asString(block.eyebrow)}
          heading={asString(block.heading)}
          intro={asString(block.intro)}
          items={items}
        />
      )
    }

    case 'comparisonTable': {
      const rawCols = Array.isArray(block.columns) ? block.columns : []
      const columns = rawCols
        .map((c) => asString((c as Record<string, unknown>)?.label))
        .filter((x): x is string => Boolean(x))
      const rawRows = Array.isArray(block.rows) ? block.rows : []
      const rows = rawRows
        .map((r) => {
          const rec = (r || {}) as Record<string, unknown>
          const label = asString(rec.label)
          if (!label) return null
          const cells = Array.isArray(rec.cells)
            ? rec.cells.map((cell) => asString((cell as Record<string, unknown>)?.value) || '—')
            : []
          return { label, cells }
        })
        .filter((x): x is { label: string; cells: string[] } => Boolean(x))
      return (
        <ComparisonTableSection
          key={key}
          anchorId={anchorId}
          eyebrow={asString(block.eyebrow)}
          heading={asString(block.heading)}
          caption={asString(block.caption)}
          columns={columns}
          rows={rows}
        />
      )
    }

    case 'audienceFit': {
      const bestForItems = Array.isArray(block.bestForItems)
        ? block.bestForItems
            .map((x) => asString((x as Record<string, unknown>)?.text))
            .filter((x): x is string => Boolean(x))
        : []
      const whenToUseItems = Array.isArray(block.whenToUseItems)
        ? block.whenToUseItems
            .map((x) => asString((x as Record<string, unknown>)?.text))
            .filter((x): x is string => Boolean(x))
        : []
      return (
        <AudienceFitSection
          key={key}
          anchorId={anchorId}
          eyebrow={asString(block.eyebrow)}
          heading={asString(block.heading)}
          bestForHeading={asString(block.bestForHeading)}
          bestForItems={bestForItems}
          whenToUseHeading={asString(block.whenToUseHeading)}
          whenToUseItems={whenToUseItems}
          notSuitableHeading={asString(block.notSuitableHeading)}
          notSuitableNote={asString(block.notSuitableNote)}
        />
      )
    }

    case 'eeatCredibility': {
      const founder = (block.founderNote || {}) as Record<string, unknown>
      const founderPhotoUrl =
        founder.photo &&
        typeof founder.photo === 'object' &&
        'url' in founder.photo &&
        typeof (founder.photo as { url?: unknown }).url === 'string'
          ? (founder.photo as { url: string }).url
          : undefined
      const outcomesRaw = Array.isArray(block.customerOutcomes) ? block.customerOutcomes : []
      const customerOutcomes = outcomesRaw
        .map((o) => {
          const rec = (o || {}) as Record<string, unknown>
          const label = asString(rec.label)
          const summary = asString(rec.summary)
          if (!label || !summary) return null
          const photoUrl =
            rec.photo &&
            typeof rec.photo === 'object' &&
            'url' in rec.photo &&
            typeof (rec.photo as { url?: unknown }).url === 'string'
              ? (rec.photo as { url: string }).url
              : undefined
          return {
            label,
            summary,
            photoUrl,
            photoAlt: asString(rec.photoAlt),
          }
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x))
      return (
        <EeatCredibilitySection
          key={key}
          anchorId={anchorId}
          eyebrow={asString(block.eyebrow)}
          heading={asString(block.heading)}
          founderName={asString(founder.authorName)}
          founderRole={asString(founder.authorRole)}
          founderNote={asString(founder.note)}
          founderPhotoUrl={founderPhotoUrl}
          founderPhotoAlt={asString(founder.photoAlt)}
          sourcingSummary={asString(block.sourcingSummary)}
          manufacturingOrigin={asString(block.manufacturingOrigin)}
          customerOutcomes={customerOutcomes}
        />
      )
    }

    default:
      if (process.env.NODE_ENV !== 'production') {
        console.warn(`[BlockRenderer] Unknown blockType "${block.blockType}" skipped safely.`)
      }
      return null
  }
}

export interface BlockRendererProps {
  blocks?: PageBlockData[] | null
  pageTitle?: string
}

export function BlockRenderer({ blocks, pageTitle }: BlockRendererProps) {
  if (!Array.isArray(blocks) || blocks.length === 0) {
    return null
  }

  return <>{blocks.map((block, idx) => renderSingleBlock(block, idx, pageTitle))}</>
}
