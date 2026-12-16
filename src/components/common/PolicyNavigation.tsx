'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Truck, RotateCcw, FileText, ShieldCheck, HelpCircle, Mail } from 'lucide-react'
import { useLayoutChrome } from '@/components/providers/LayoutChromeProvider'
import type { LayoutPolicyLink, PolicyIconType } from '@/lib/cms/layout-defaults'

function getPolicyIcon(iconType: PolicyIconType) {
  switch (iconType) {
    case 'shipping':
      return Truck
    case 'return':
      return RotateCcw
    case 'privacy':
      return ShieldCheck
    case 'faq':
      return HelpCircle
    case 'contact':
      return Mail
    case 'terms':
    default:
      return FileText
  }
}

export function PolicyNavigation({
  heading,
  links,
}: {
  heading?: string
  links?: LayoutPolicyLink[]
} = {}) {
  const pathname = usePathname()
  const chrome = useLayoutChrome()

  const activeHeading = heading || chrome.policyNavHeading
  const activeLinks = links && links.length > 0 ? links : chrome.policyLinks

  return (
    <div className="pt-8 border-t border-[#E8C4D4]/60">
      <h2 className="text-xs uppercase tracking-widest text-[#6B2D5C] font-bold font-sans mb-3">
        {activeHeading}
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {activeLinks.map((item) => {
          const isActive = pathname === item.link
          const Icon = getPolicyIcon(item.iconType)
          return (
            <Link
              key={item.link}
              href={item.link}
              prefetch={true}
              scroll={true}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-full border text-xs font-semibold transition-all duration-150 ${isActive
                ? 'bg-[#6B2D5C] text-white border-[#6B2D5C] shadow-xs'
                : 'bg-white text-[#2B1822] border-[#E8C4D4]/70 hover:border-[#6B2D5C] hover:text-[#6B2D5C] hover:bg-[#FBF6F8]'
                }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#6B2D5C]'}`} />
              <span className="truncate">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
