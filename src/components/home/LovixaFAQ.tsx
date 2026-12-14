'use client'

import { useState } from 'react'
import { Plus, Minus } from 'lucide-react'
import { SectionHeader } from '@/components/ui/SectionHeader'
import type { StorefrontFAQsData } from '@/lib/cms/products'

const DEFAULT_FAQS = [
  {
    question: 'Is LOVIXA Shampoo suitable for all hair types?',
    answer:
      'LOVIXA Rosemary & Methi Dana Shampoo is crafted with pure botanical extracts for natural, untreated hair and everyday scalp wellness. Important Note: It is NOT suitable for chemically treated hair such as Keratin, Cysteine, or chemical smoothening treatments. For natural hair types, it gently cleanses buildup without stripping protective scalp oils.',
  },
  {
    question: 'How should I use the Hair Oil and Shampoo in my weekly routine?',
    answer:
      'Warm 4 to 5 drops of LOVIXA Rosemary Hair Oil and gently massage into your scalp and roots—either for 20 to 30 minutes before washing or overnight for deep nourishment. Wash hair on alternate days with LOVIXA Rosemary & Methi Dana Shampoo to keep your scalp clean, balanced, and flake-free.',
  },
  {
    question: 'What key Ayurvedic ingredients are in LOVIXA hair care formulas?',
    answer:
      'LOVIXA formulas blend 14 traditional Ayurvedic herbs and cold-pressed oils, led by Rosemary, Methi Dana (fenugreek), Bhringraj, Amla, and Eucalyptus. Each batch is 100% free from harsh SLS/SLES sulfates, parabens, mineral oil, and synthetic silicones so sensitive scalps stay comfortable and naturally hydrated.',
  },
  {
    question: 'Which LOVIXA product should I choose: Shampoo, Hair Oil, or the Duo?',
    answer:
      'Choose the 200ml Rosemary & Methi Dana Shampoo if your primary focus is gentle scalp cleansing and excess oil removal. Pick the 100ml Rosemary Hair Oil for root nourishment and dry ends. Select the Complete Hair Care Duo (200ml + 100ml) for full 21-day breakage, frizz, and scalp balance.',
  },
  {
    question: 'What are the shipping charges and delivery timelines across India?',
    answer:
      'LOVIXA provides reliable Pan-India delivery across serviceable pin codes with free shipping on prepaid orders. All orders are carefully packed within 24 to 48 business hours at our facility in Surat, Gujarat and typically reach your doorstep within 3 to 5 business days with live SMS and WhatsApp tracking.',
  },
  {
    question: 'Are LOVIXA products 100% cruelty-free and vegan?',
    answer:
      'Yes. LOVIXA COSMETIC never conducts animal testing at any stage of ingredient sourcing, botanical formulation, or finished product manufacturing. Every shampoo and cold-pressed hair oil batch is 100% vegan, cruelty-free, and aligned with ethical Ayurvedic quality standards for safe everyday personal care.',
  },
]

interface Props {
  data?: StorefrontFAQsData
}

export function LovixaFAQ({ data }: Props) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  const heading = data?.heading || 'Hair Ritual & Care Guidance'
  const subtitle =
    data?.subtitle ||
    'Everything you need to know about our botanical sourcing, usage rituals, and mindful delivery'
  const items = data?.items && data.items.length > 0 ? data.items : DEFAULT_FAQS

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx)
  }

  return (
    <section id="faq" className="py-14 sm:py-20 bg-[#FBF6F8] border-b border-[#E8C4D4]/40 relative">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <SectionHeader
          eyebrow="RITUAL GUIDANCE"
          title={heading}
          subtitle={subtitle}
        />

        {/* Clean Modern Accordion List */}
        <div className="bg-white rounded-2xl border border-[#E8C4D4]/60 p-5 sm:p-8 shadow-xs divide-y divide-[#E8C4D4]/30">
          {items.map((faq, idx) => {
            const isOpen = openIndex === idx
            const panelId = `faq-panel-${idx}`

            return (
              <div key={idx} className="py-4 first:pt-0 last:pb-0">
                <h3 className="m-0">
                  <button
                    type="button"
                    onClick={() => toggle(idx)}
                    className="w-full flex items-center justify-between text-left gap-4 py-2 cursor-pointer group"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                  >
                    <span className="text-sm sm:text-base font-semibold text-[#2B1822] group-hover:text-[#6B2D5C] transition-colors leading-snug">
                      {faq.question}
                    </span>
                    <div className="w-7 h-7 rounded-full bg-[#FBF6F8] flex items-center justify-center shrink-0 text-[#6B2D5C] group-hover:bg-[#6B2D5C] group-hover:text-white transition-all">
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </div>
                  </button>
                </h3>

                <div
                  id={panelId}
                  className={`grid transition-all duration-200 ease-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="pt-2 pb-1 text-xs sm:text-sm text-[#2B1822]/75 leading-relaxed font-sans">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

      </div>
    </section>
  )
}
