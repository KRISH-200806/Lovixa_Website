'use client'

import React from 'react'
import { useRowLabel } from '@payloadcms/ui'

const BLOCK_TYPE_NAMES: Record<string, string> = {
  heroBanner: 'Hero Banner',
  richText: 'Rich Text / Editorial',
  splitStory: 'Split Story',
  featureGrid: 'Feature / Pillar Grid',
  policySections: 'Policy Sections',
  faqAccordion: 'FAQ Accordion',
  contactSection: 'Contact Section',
  newsletter: 'Newsletter',
  showcaseBanner: 'Showcase Banner',
  ctaBanner: 'CTA Banner',
}

export function BlockRowLabel() {
  const { data, rowNumber } = useRowLabel<Record<string, unknown>>()
  const indexLabel = typeof rowNumber === 'number' ? String(rowNumber + 1).padStart(2, '0') : ''

  const blockType = typeof data?.blockType === 'string' ? BLOCK_TYPE_NAMES[data.blockType] || data.blockType : ''
  const preview =
    (typeof data?.heading === 'string' && data.heading.trim()) ||
    (typeof data?.title === 'string' && data.title.trim()) ||
    (typeof data?.question === 'string' && data.question.trim()) ||
    (typeof data?.badge === 'string' && data.badge.trim()) ||
    (typeof data?.eyebrow === 'string' && data.eyebrow.trim()) ||
    (typeof data?.platform === 'string' && data.platform.trim()) ||
    (typeof data?.text === 'string' && data.text.trim().slice(0, 48)) ||
    (typeof data?.anchorId === 'string' && `#${data.anchorId.trim()}`) ||
    ''

  const parts = [indexLabel, blockType, preview].filter(Boolean)

  return (
    <span style={{ fontWeight: 600 }}>
      {parts.length > 0 ? parts.join(' · ') : `Item ${indexLabel || ''}`.trim()}
    </span>
  )
}
