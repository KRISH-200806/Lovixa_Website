'use client'

import React, { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export interface FaqAccordionItem {
  id?: string | null
  question: string
  answer: string
  category?: string | null
}

export function FaqAccordionBlockView({
  anchorId,
  eyebrow,
  heading,
  subtitle,
  enableCategoryFilter = true,
  items,
}: {
  anchorId?: string
  eyebrow?: string
  heading?: string
  subtitle?: string
  enableCategoryFilter?: boolean
  items: FaqAccordionItem[]
}) {
  const [activeTab, setActiveTab] = useState<'all' | 'products' | 'usage' | 'orders' | 'shipping'>('all')
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({ '0': true })

  const filteredFaqs =
    !enableCategoryFilter || activeTab === 'all'
      ? items
      : items.filter((f) => f.category === activeTab || f.category === 'all')

  const toggle = (key: string) => {
    setOpenIds((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <section id={anchorId} className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {(eyebrow || heading || subtitle) && (
        <div className="text-center max-w-2xl mx-auto space-y-3">
          {eyebrow && (
            <span className="text-xs font-bold uppercase tracking-widest text-[#6B2D5C] font-sans">
              {eyebrow}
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

      {enableCategoryFilter && (
        <div className="flex items-center justify-center flex-wrap gap-2">
          {[
            { id: 'all', label: 'All Questions' },
            { id: 'products', label: 'Formulations & Products' },
            { id: 'usage', label: 'Rituals & Usage' },
            { id: 'orders', label: 'Orders & Payments' },
            { id: 'shipping', label: 'Shipping & Delivery' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer font-sans ${
                activeTab === tab.id
                  ? 'bg-[#6B2D5C] text-white shadow-sm'
                  : 'bg-white text-[#2B1822] hover:bg-[#E8C4D4]/30 hover:text-[#6B2D5C] border border-[#E8C4D4]/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      <div className="space-y-4">
        {filteredFaqs.map((faq, idx) => {
          const faqKey = faq.id || String(idx)
          const isOpen = Boolean(openIds[faqKey])

          return (
            <div
              key={faqKey}
              className="bg-white rounded-2xl border border-[#E8C4D4]/60 overflow-hidden transition-all duration-200 hover:border-[#6B2D5C]/50 shadow-2xs"
            >
              <button
                type="button"
                onClick={() => toggle(faqKey)}
                className="w-full text-left p-6 sm:p-7 flex items-center justify-between gap-4 cursor-pointer focus:outline-none"
                aria-expanded={isOpen}
              >
                <span className="text-base sm:text-lg font-sans font-bold text-[#2B1822]">
                  {faq.question}
                </span>
                <div
                  className={`w-8 h-8 rounded-full bg-[#FBF6F8] border border-[#E8C4D4]/60 flex items-center justify-center text-[#6B2D5C] shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 bg-[#6B2D5C] text-white border-[#6B2D5C]' : ''
                  }`}
                >
                  <ChevronDown className="w-4 h-4" />
                </div>
              </button>

              {isOpen && (
                <div className="px-6 pb-6 sm:px-7 sm:pb-7 text-xs sm:text-sm text-[#2B1822]/80 leading-relaxed border-t border-[#E8C4D4]/30 pt-4 font-sans whitespace-pre-line">
                  {faq.answer}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
