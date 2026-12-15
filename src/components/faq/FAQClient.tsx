'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronDown, Mail } from 'lucide-react'
import { PageHeaderBanner } from '@/components/common/PageHeaderBanner'
import { PolicyNavigation } from '@/components/common/PolicyNavigation'
import type { PageDocument } from '@/lib/cms/pages'
import { DEFAULT_FAQS } from '@/lib/cms/faq-defaults'

export { DEFAULT_FAQS }

interface FAQClientProps {
  page: PageDocument | null
}

export function FAQClient({ page }: FAQClientProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'products' | 'usage' | 'orders' | 'shipping'>('all')
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    'q-1': true,
    'q-2': true,
  })

  const rawFaqs =
    page?.faqItems && page.faqItems.length > 0
      ? page.faqItems.map((item, idx) => ({
          id: item.id || `faq-${idx}`,
          category: (item.category as any) || 'all',
          question: item.question,
          answer: item.answer,
        }))
      : DEFAULT_FAQS

  const toggle = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const filteredFaqs =
    activeTab === 'all'
      ? rawFaqs
      : rawFaqs.filter((f) => f.category === activeTab || f.category === 'all')

  const headerImg =
    (typeof page?.headerImage === 'object' && page?.headerImage?.url) ||
    page?.headerImageUrl ||
    '/images/lovixa-hero-banner-products.jpg'

  return (
    <div className="bg-[#FBF6F8] min-h-[75vh] py-6 sm:py-10 text-[#2B1822]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <PageHeaderBanner
          breadcrumbs={[
            { label: 'Help & Support', href: '/contact' },
            { label: 'FAQs' },
          ]}
          badge={page?.badge || 'CLEAR & HONEST ANSWERS'}
          title={page?.title || 'Got Questions?'}
          highlightTitle={page?.highlightTitle || 'Frequently Asked Questions'}
          subtitle={
            page?.subtitle ||
            'Everything you need to know about our hair care formulations, everyday rituals, ordering, and delivery.'
          }
          imageSrc={headerImg}
          imageAlt={page?.title || 'LOVIXA FAQ and Knowledge'}
          priority
        />
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 pt-8">
        {/* Category Filter Pills */}
        <div className="flex items-center justify-center flex-wrap gap-2 pt-2">
          {[
            { id: 'all', label: 'All Questions' },
            { id: 'products', label: 'Formulations & Products' },
            { id: 'usage', label: 'Rituals & Usage' },
            { id: 'orders', label: 'Orders & Payments' },
            { id: 'shipping', label: 'Shipping & Delivery' },
          ].map((tab) => (
            <button
              key={tab.id}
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

        {/* Accordions */}
        <div className="space-y-4 pt-4">
          {filteredFaqs.map((faq, idx) => {
            const faqKey = faq.id || `faq-item-${idx}`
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
                  <div className="px-6 pb-6 sm:px-7 sm:pb-7 text-xs sm:text-sm text-[#2B1822]/80 leading-relaxed border-t border-[#E8C4D4]/30 pt-4 font-sans">
                    {faq.answer}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Contact Banner */}
        <div className="p-8 sm:p-10 rounded-3xl bg-[#E8C4D4]/25 border border-[#E8C4D4]/70 text-center space-y-4">
          <h3 className="font-sans font-bold text-xl sm:text-2xl text-[#2B1822]">Still have questions?</h3>
          <p className="text-xs sm:text-sm text-[#2B1822]/75 font-sans max-w-md mx-auto">
            Our concierge team is always delighted to assist you with order questions or personalized routine advice.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="mailto:lovixacosmetic@gmail.com"
              className="btn-primary !py-2.5 !px-6"
            >
              <Mail className="w-4 h-4 text-[#E8C4D4]" />
              <span>Email Support</span>
            </a>
            <Link
              href="/contact"
              prefetch={true}
              scroll={true}
              className="btn-secondary !py-2.5 !px-6"
            >
              <span>Contact Page</span>
            </Link>
          </div>
        </div>

        <PolicyNavigation />
      </div>
    </div>
  )
}
