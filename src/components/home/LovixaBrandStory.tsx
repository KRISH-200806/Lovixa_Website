'use client'

import { ShieldCheck, Heart, Leaf, Award } from 'lucide-react'
import { SectionHeader } from '@/components/ui/SectionHeader'
import type { StorefrontBrandStoryData } from '@/lib/cms/products'

const DEFAULT_SEALS = [
  {
    iconType: 'leaf' as const,
    title: 'Botanical-Rich Formula',
    subtitle: 'Cold-Pressed Herbs',
    desc: 'Extracts of Bhringraj, Amla & Rosemary blended for everyday hair care.',
  },
  {
    iconType: 'award' as const,
    title: 'Batch Quality Care',
    subtitle: 'Thoughtful Standards',
    desc: 'Prepared in small batches with careful botanical inspection.',
  },
  {
    iconType: 'shield' as const,
    title: 'Gentle on Sensitive Scalp',
    subtitle: 'Zero Harsh Sulfates',
    desc: 'Free of SLS/SLES, parabens & synthetic silicones for everyday comfort.',
  },
  {
    iconType: 'heart' as const,
    title: 'Cruelty-Free',
    subtitle: 'Vegan & Ethical',
    desc: 'Crafted with respect for nature. Never tested on animals.',
  },
]

function getIcon(type?: string) {
  switch (type) {
    case 'award':
      return Award
    case 'shield':
      return ShieldCheck
    case 'heart':
      return Heart
    case 'leaf':
    default:
      return Leaf
  }
}

interface Props {
  data?: StorefrontBrandStoryData
}

export function LovixaBrandStory({ data }: Props) {
  const heading = data?.heading || 'The LOVIXA Botanical Heritage'
  const storyText =
    data?.storyText ||
    'At LOVIXA, we believe hair care goes beyond surface shine and deserves steady, gentle daily care. We bring botanical-rich solutions crafted to keep your scalp comfortable and strands manageable without harsh sulfates or parabens.'
  const seals = data?.seals && data.seals.length > 0 ? data.seals : DEFAULT_SEALS

  return (
    <section id="brand-story" className="py-14 sm:py-20 bg-[#FBF6F8] relative border-b border-[#E8C4D4]/40">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        <SectionHeader
          eyebrow="OUR PHILOSOPHY"
          title={heading}
          subtitle={storyText}
          className="max-w-2xl mx-auto mb-12"
        />

        {/* 4 Refined Circular Botanical Trust Seals */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {seals.map((seal, idx) => {
            const Icon = getIcon(seal.iconType)
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-6 border border-[#E8C4D4]/60 hover:border-[#6B2D5C]/40 transition-all duration-300 text-center flex flex-col items-center group shadow-xs hover:shadow-md"
              >
                <div className="w-14 h-14 rounded-full bg-[#FBF6F8] border border-[#6B2D5C]/25 text-[#6B2D5C] flex items-center justify-center shadow-xs mb-3.5 group-hover:scale-110 group-hover:bg-[#6B2D5C] group-hover:text-white transition-all">
                  <Icon className="w-6 h-6 stroke-[1.8]" />
                </div>
                <h3 className="text-sm font-bold text-[#2B1822] block mb-0.5">
                  {seal.title}
                </h3>
                <span className="text-[11px] font-semibold text-[#6B2D5C] block mb-2">
                  {seal.subtitle}
                </span>
                <p className="text-[11px] text-[#2B1822]/65 leading-relaxed">
                  {seal.desc}
                </p>
              </div>
            )
          })}
        </div>

      </div>
    </section>
  )
}
