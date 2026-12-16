'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Leaf,
  Droplets,
  Truck,
  RotateCcw,
} from 'lucide-react'

interface BannerSlide {
  id: string
  eyebrow: string
  title: string
  highlight: string
  subtitle: string
  primaryCtaText: string
  primaryCtaLink: string
  secondaryCtaText: string
  secondaryCtaLink: string
  image: string
  badgeText: string
}

const HERO_SLIDES: BannerSlide[] = [
  {
    id: 'slide-model',
    eyebrow: 'BOTANICAL-RICH HAIR CARE ESSENTIALS',
    title: 'Ayurvedic Hair Wellness',
    highlight: 'Crafted for Daily Scalp Care',
    subtitle:
      'Enriched with Rosemary, Methi Dana & Cold-Pressed Botanical Oils. Formulated to gently clarify your scalp and condition roots for soft, manageable hair.',
    primaryCtaText: 'SHOP COLLECTION',
    primaryCtaLink: '#collection',
    secondaryCtaText: 'EXPLORE RITUAL',
    secondaryCtaLink: '#concerns',
    image: '/images/lovixa-hero-banner-model.jpg',
    badgeText: 'BOTANICAL-RICH FORMULA • SULFATE & PARABEN FREE',
  },
  {
    id: 'slide-products',
    eyebrow: 'THE COMPLETE EVERYDAY ESSENTIALS',
    title: 'GENTLE CLEANSING & DEEP',
    highlight: 'ROOT NOURISHMENT.',
    subtitle:
      'LOVIXA Botanical Refreshing Shampoo (200ml) & Nourishing Hair Oil (100ml). The perfect daily routine for clean scalp, soft ends, and manageable hair.',
    primaryCtaText: 'EXPLORE THE DUO',
    primaryCtaLink: '#concerns',
    secondaryCtaText: 'VIEW PRODUCTS',
    secondaryCtaLink: '#collection',
    image: '/images/lovixa-hero-banner-products.jpg',
    badgeText: '200ML SHAMPOO + 100ML HAIR OIL',
  },
  {
    id: 'slide-duo',
    eyebrow: 'BOTANICAL-RICH FORMULATION',
    title: 'COMPLETE BOTANICAL',
    highlight: 'HAIR CARE DUO SET.',
    subtitle:
      'Nourish your scalp from root to tip with cold-pressed botanical hair care. Mindfully crafted with botanical-rich formulations and Pan-India delivery.',
    primaryCtaText: 'SHOP THE DUO',
    primaryCtaLink: '#collection',
    secondaryCtaText: 'WHY LOVIXA',
    secondaryCtaLink: '#why-choose',
    image: '/images/lovixa-duo.jpg',
    badgeText: 'BOTANICAL-RICH HAIR CARE',
  },
]

const TRUST_PILLARS = [
  {
    icon: Leaf,
    title: 'Botanical-Rich Formula',
    desc: 'Sulfate & Paraben Free',
  },
  {
    icon: ShieldCheck,
    title: 'Gentle on Sensitive Scalp',
    desc: 'Mild Everyday Cleanser',
  },
  {
    icon: Droplets,
    title: 'Cold-Pressed Nutrition',
    desc: 'Deep Root Conditioning',
  },
  {
    icon: Truck,
    title: 'Free Pan-India Delivery',
    desc: 'On All Prepaid Orders',
  },
  {
    icon: RotateCcw,
    title: '7-Day Easy Resolution',
    desc: 'Hassle-Free Damaged Transit Care',
  },
]

import type {
  StorefrontHeroSlide,
  StorefrontHeroTrustPillar,
} from '@/lib/cms/products'
import { isValidCmsHref } from '@/lib/cms/validate-link'

const TRUST_PILLAR_ICON_MAP = {
  leaf: Leaf,
  shield: ShieldCheck,
  droplets: Droplets,
  truck: Truck,
  rotate: RotateCcw,
  sparkles: Sparkles,
} as const

export function LovixaHero({
  slides,
  trustPillars,
}: {
  slides?: StorefrontHeroSlide[]
  trustPillars?: StorefrontHeroTrustPillar[]
}) {
  const activeSlides: BannerSlide[] =
    slides && slides.length > 0
      ? slides.map((s, idx) => ({
          id: `cms-slide-${idx}`,
          eyebrow: s.badge || 'BOTANICAL-RICH HAIR CARE ESSENTIALS',
          title: s.heading || 'Ayurvedic Hair Wellness',
          highlight: s.highlightHeading || 'Crafted for Daily Scalp Care',
          subtitle: s.subheading || 'Enriched with Rosemary, Methi Dana & Cold-Pressed Botanical Oils.',
          primaryCtaText: s.ctaText || 'SHOP COLLECTION',
          primaryCtaLink: s.ctaLink && isValidCmsHref(s.ctaLink) ? s.ctaLink : '/products',
          secondaryCtaText: s.secondaryCtaText || 'EXPLORE RITUAL',
          secondaryCtaLink:
            s.secondaryCtaLink && isValidCmsHref(s.secondaryCtaLink) ? s.secondaryCtaLink : '/about',
          image: s.image || s.imageUrl || '/images/lovixa-hero-banner-products.jpg',
          badgeText: s.badge || 'BOTANICAL-RICH FORMULA • SULFATE & PARABEN FREE',
        }))
      : HERO_SLIDES

  const activeTrustPillars =
    trustPillars && trustPillars.length > 0
      ? trustPillars.map((pillar) => ({
          icon: TRUST_PILLAR_ICON_MAP[pillar.iconType || 'leaf'] || Leaf,
          title: pillar.title,
          desc: pillar.desc,
        }))
      : TRUST_PILLARS

  const [current, setCurrent] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [autoplayReady, setAutoplayReady] = useState(false)

  const totalSlides = activeSlides.length

  const nextSlide = useCallback(() => {
    setCurrent((prev) => (prev + 1) % totalSlides)
  }, [totalSlides])

  // Defer autoplay until well after window load / mobile LCP so slide 0 never swaps mid-load
  useEffect(() => {
    if (totalSlides <= 1) return
    let timerId: ReturnType<typeof setTimeout> | undefined
    const scheduleAutoplay = () => {
      timerId = setTimeout(() => setAutoplayReady(true), 9000)
    }

    if (document.readyState === 'complete') {
      scheduleAutoplay()
    } else {
      window.addEventListener('load', scheduleAutoplay, { once: true })
    }

    return () => {
      window.removeEventListener('load', scheduleAutoplay)
      if (timerId) clearTimeout(timerId)
    }
  }, [totalSlides])

  useEffect(() => {
    if (!autoplayReady || isPaused || totalSlides <= 1) return
    const timer = setInterval(nextSlide, 5500)
    return () => clearInterval(timer)
  }, [autoplayReady, isPaused, nextSlide, totalSlides])

  return (
    <section
      aria-label="Hero Banner Slideshow"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative overflow-hidden bg-[#2B1822] text-white select-none"
    >
      {/* ============================================================== */}
      {/* 1. FULL-WIDTH CINEMATIC HERO SLIDER (UNCROPPED ALL SCREENS)    */}
      {/* ============================================================== */}
      <div className="relative w-full md:aspect-[9/4] md:min-h-[450px] overflow-hidden bg-[#2B1822]">
        {activeSlides.map((slide, idx) => {
          const isActive = idx === current
          return (
            <div
              key={slide.id}
              className={`transition-opacity duration-700 ease-in-out ${
                isActive
                  ? 'relative md:absolute md:inset-0 opacity-100 z-10 pointer-events-auto'
                  : 'hidden md:block md:absolute md:inset-0 opacity-0 z-0 pointer-events-none'
              }`}
            >
              {/* Full-Bleed Background Banner Image: 100% uncropped on mobile & desktop */}
              <div className="relative w-full aspect-[9/4] md:aspect-auto md:h-full bg-[#F5EDE1] md:bg-[#2B1822]">
                <Image
                  src={slide.image}
                  alt={`${slide.title} ${slide.highlight} — LOVIXA Cosmetic`}
                  fill
                  priority={idx === 0}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  fetchPriority={idx === 0 ? 'high' : undefined}
                  className="object-cover object-right"
                  sizes="100vw"
                />
                {/* Mobile bottom fade into copy + Desktop left readability scrim leaving product right bright */}
                <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#2B1822] to-transparent md:hidden z-10 pointer-events-none" />
                <div
                  className="hidden md:block absolute inset-y-0 left-0 md:w-[72%] lg:w-[60%] xl:w-[56%] z-10 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(28, 13, 21, 0.92) 0%, rgba(28, 13, 21, 0.82) 50%, rgba(43, 24, 34, 0.48) 78%, rgba(43, 24, 34, 0) 100%)',
                  }}
                />
              </div>

              {/* Hero Copy Layer: flows cleanly below image on mobile, overlays left side on md+ */}
              <div className="relative md:absolute md:inset-0 z-20 flex items-center bg-[#2B1822] md:bg-transparent">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12 md:py-8 lg:py-10 w-full">
                  <div className="max-w-lg md:max-w-md lg:max-w-lg xl:max-w-xl mx-auto md:mx-0 space-y-2.5 sm:space-y-3.5 md:space-y-4 text-center md:text-left">
                    {/* Eyebrow Pill */}
                    <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#2B1822]/75 backdrop-blur-md border border-white/30 text-white shadow-sm">
                      <Sparkles className="w-3 h-3 text-[#E8C4D4]" />
                      <span className="text-[10px] sm:text-xs font-bold tracking-[0.2em] uppercase font-sans">
                        {slide.eyebrow}
                      </span>
                    </div>

                    {/* Refined Luxury Headline — single H1 on slide 0 only */}
                    {idx === 0 ? (
                      <h1 className="text-2xl sm:text-3xl md:text-3xl lg:text-4xl xl:text-5xl font-sans font-bold tracking-tight leading-[1.15] text-white uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
                        {slide.title}{' '}
                        <span className="text-[#F0D2DF] block sm:inline font-medium">
                          {slide.highlight}
                        </span>
                      </h1>
                    ) : (
                      <h2 className="text-2xl sm:text-3xl md:text-3xl lg:text-4xl xl:text-5xl font-sans font-bold tracking-tight leading-[1.15] text-white uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
                        {slide.title}{' '}
                        <span className="text-[#F0D2DF] block sm:inline font-medium">
                          {slide.highlight}
                        </span>
                      </h2>
                    )}

                    {/* Subtitle */}
                    <p className="text-xs sm:text-sm md:text-sm lg:text-base text-white/95 leading-relaxed font-sans font-normal max-w-lg mx-auto md:mx-0 drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]">
                      {slide.subtitle}
                    </p>

                    {/* Formulation Highlight Badge */}
                    <div className="flex items-center justify-center md:justify-start gap-2 text-[11px] sm:text-xs font-semibold tracking-wider text-[#F0D2DF] uppercase font-sans drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)]">
                      <Leaf className="w-3.5 h-3.5 text-[#F0D2DF] shrink-0" />
                      <span>{slide.badgeText}</span>
                    </div>

                    {/* Refined Pill CTAs */}
                    <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center justify-center md:justify-start gap-2.5 sm:gap-3.5">
                      <Link
                        href={slide.primaryCtaLink}
                        className="px-6 sm:px-8 py-3 sm:py-3.5 rounded-full bg-[#6B2D5C] hover:bg-[#562349] text-white text-xs sm:text-sm font-bold tracking-wider uppercase transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-2 group cursor-pointer text-center"
                      >
                        <span>{slide.primaryCtaText}</span>
                        <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
                      </Link>

                      <Link
                        href={slide.secondaryCtaLink}
                        className="px-5 sm:px-7 py-3 sm:py-3.5 rounded-full bg-[#2B1822]/75 hover:bg-[#2B1822]/95 backdrop-blur-md text-white border border-white/45 hover:border-white text-xs sm:text-sm font-bold tracking-wider uppercase transition-all duration-300 shadow-md flex items-center justify-center cursor-pointer text-center"
                      >
                        <span>{slide.secondaryCtaText}</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}

        {/* Carousel Indicator Dots */}
        <div className="absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center bg-black/40 backdrop-blur-md px-1.5 rounded-full border border-white/20">
          {activeSlides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrent(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              aria-current={idx === current ? 'true' : undefined}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
            >
              <span
                className={`h-2 rounded-full transition-all duration-300 block ${
                  idx === current ? 'w-7 bg-[#6B2D5C]' : 'w-2 bg-white/50 hover:bg-white'
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. D2C TRUST PILLARS BAR (The Wellness Shop Proof Bar)          */}
      {/* ============================================================== */}
      <div className="bg-[#FBF6F8] text-[#2B1822] border-y border-[#E8C4D4]/50 py-4 sm:py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6 items-center">
            {activeTrustPillars.map((pillar, idx) => {
              const Icon = pillar.icon
              return (
                <div key={idx} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#6B2D5C]/10 border border-[#6B2D5C]/20 text-[#6B2D5C] flex items-center justify-center shrink-0 shadow-xs">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold font-sans text-[#2B1822] truncate leading-tight">
                      {pillar.title}
                    </p>
                    <p className="text-[10px] sm:text-xs text-[#2B1822]/75 font-medium font-sans truncate">
                      {pillar.desc}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
