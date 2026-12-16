import Link from 'next/link'
import { Sparkles, Truck, Tag, ShieldCheck } from 'lucide-react'
import {
  DEFAULT_ANNOUNCEMENT_BAR,
  type AnnouncementIconType,
  type LayoutAnnouncementBarData,
} from '@/lib/cms/layout-defaults'

function getAnnouncementIcon(iconType: AnnouncementIconType) {
  switch (iconType) {
    case 'tag':
      return Tag
    case 'truck':
      return Truck
    case 'shield':
      return ShieldCheck
    case 'sparkles':
    default:
      return Sparkles
  }
}

export function AnnouncementBar({ data }: { data?: LayoutAnnouncementBarData }) {
  const active = data || DEFAULT_ANNOUNCEMENT_BAR

  if (!active.enabled || !active.messages || active.messages.length === 0) {
    return null
  }

  return (
    <aside
      aria-label="Announcement Offers & Shipping Marquee"
      style={{
        backgroundColor: active.backgroundColor,
        color: active.textColor,
        borderColor: active.borderColor,
        contain: 'layout style',
      }}
      className="text-[11px] sm:text-xs font-semibold h-9 sm:h-10 min-h-[36px] flex items-center border-b relative z-50 overflow-hidden select-none"
    >
      <div className="w-full flex items-center overflow-hidden">
        {/* Continuous looping marquee */}
        <div className="flex animate-marquee whitespace-nowrap items-center hover:[animation-play-state:paused]">
          {[0, 1].map((loopIdx) => (
            <div key={loopIdx} className="flex items-center">
              {active.messages.map((item, idx) => {
                const Icon = getAnnouncementIcon(item.iconType)
                const isExternal = item.link.startsWith('https://')
                return (
                  <div key={`${loopIdx}-${idx}`} className="inline-flex items-center gap-2.5 mx-6 sm:mx-8">
                    <Icon className="w-3.5 h-3.5 text-white/90 shrink-0" />
                    {isExternal ? (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-white/80 transition-colors tracking-wider uppercase font-sans flex items-center gap-2"
                      >
                        <span>{item.text}</span>
                      </a>
                    ) : (
                      <Link
                        href={item.link}
                        className="hover:text-white/80 transition-colors tracking-wider uppercase font-sans flex items-center gap-2"
                      >
                        <span>{item.text}</span>
                      </Link>
                    )}
                    <span className="text-[#E8C4D4]/90 ml-4">•</span>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </aside>
  )
}

export default AnnouncementBar
