import React from 'react'
import { CheckCircle2, HelpCircle, ListOrdered, ShieldCheck, Sparkles, Users } from 'lucide-react'
import { CompatImage as Image } from '@/components/common/CompatImage'

export function QuickSummarySection({
  anchorId,
  eyebrow = 'IN SHORT',
  heading,
  summaryText,
  highlights,
}: {
  anchorId?: string
  eyebrow?: string
  heading?: string
  summaryText?: string
  highlights?: Array<{ text?: string | null }>
}) {
  if (!summaryText || !summaryText.trim()) return null

  const cleanHighlights = Array.isArray(highlights)
    ? highlights.map((h) => h?.text?.trim()).filter((x): x is string => Boolean(x))
    : []

  return (
    <section
      id={anchorId}
      aria-label={heading || 'Quick Summary'}
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
    >
      <div className="rounded-2xl sm:rounded-3xl bg-white border border-[#E8C4D4]/70 p-5 sm:p-7 shadow-2xs space-y-3">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#6B2D5C] font-sans">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>{eyebrow}</span>
        </div>
        {heading && (
          <h2 className="text-lg sm:text-xl font-serif font-bold text-[#2B1822] leading-snug">
            {heading}
          </h2>
        )}
        <p className="text-sm sm:text-base text-[#2B1822]/85 leading-relaxed font-sans">
          {summaryText}
        </p>
        {cleanHighlights.length > 0 && (
          <ul className="flex flex-wrap gap-2 pt-1">
            {cleanHighlights.map((item, idx) => (
              <li
                key={idx}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2B1822] bg-[#FBF6F8] border border-[#E8C4D4]/60 px-3 py-1 rounded-full font-sans"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#6B2D5C] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export function DefinitionBoxSection({
  anchorId,
  eyebrow = 'PLAIN-LANGUAGE DEFINITION',
  termHeading,
  definition,
  contextNote,
}: {
  anchorId?: string
  eyebrow?: string
  termHeading?: string
  definition?: string
  contextNote?: string
}) {
  if (!termHeading || !definition) return null

  return (
    <section id={anchorId} className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="rounded-2xl bg-[#FBF6F8] border-l-4 border-[#6B2D5C] border-y border-r border-[#E8C4D4]/70 p-6 sm:p-7 space-y-2.5">
        {eyebrow && (
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#6B2D5C] font-sans">
            <HelpCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{eyebrow}</span>
          </div>
        )}
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#2B1822]">{termHeading}</h2>
        <p className="text-sm sm:text-base text-[#2B1822]/85 leading-relaxed font-sans">{definition}</p>
        {contextNote && (
          <p className="text-xs sm:text-sm text-[#2B1822]/70 leading-relaxed font-sans pt-1">
            {contextNote}
          </p>
        )}
      </div>
    </section>
  )
}

export function StructuredListSection({
  anchorId,
  listType = 'bullets',
  eyebrow,
  heading,
  intro,
  items,
}: {
  anchorId?: string
  listType?: 'bullets' | 'steps' | 'checklist'
  eyebrow?: string
  heading?: string
  intro?: string
  items: Array<{ title: string; description?: string }>
}) {
  if (!items || items.length === 0) return null

  const isSteps = listType === 'steps'
  const isChecklist = listType === 'checklist'

  return (
    <section id={anchorId} className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#E8C4D4]/60 p-6 sm:p-8 shadow-2xs space-y-5">
        {(eyebrow || heading || intro) && (
          <div className="space-y-2">
            {eyebrow && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#6B2D5C] font-sans">
                {isSteps && <ListOrdered className="w-3.5 h-3.5" />}
                {eyebrow}
              </span>
            )}
            {heading && (
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#2B1822]">{heading}</h2>
            )}
            {intro && <p className="text-xs sm:text-sm text-[#2B1822]/75 font-sans">{intro}</p>}
          </div>
        )}

        {isSteps ? (
          <ol className="space-y-3.5">
            {items.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3.5 p-4 rounded-xl bg-[#FBF6F8] border border-[#E8C4D4]/50"
              >
                <span className="w-7 h-7 rounded-full bg-[#6B2D5C] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 font-sans">
                  {idx + 1}
                </span>
                <div className="space-y-1 min-w-0">
                  <h3 className="text-sm sm:text-base font-bold text-[#2B1822] font-sans">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-xs sm:text-sm text-[#2B1822]/75 leading-relaxed font-sans">
                      {item.description}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <ul className="space-y-3">
            {items.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FBF6F8] border border-[#E8C4D4]/50"
              >
                {isChecklist ? (
                  <CheckCircle2 className="w-4 h-4 text-[#6B2D5C] shrink-0 mt-0.5" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-[#6B2D5C] shrink-0 mt-2" />
                )}
                <div className="space-y-0.5 min-w-0">
                  <p className="text-sm font-bold text-[#2B1822] font-sans">{item.title}</p>
                  {item.description && (
                    <p className="text-xs sm:text-sm text-[#2B1822]/75 leading-relaxed font-sans">
                      {item.description}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export function ComparisonTableSection({
  anchorId,
  eyebrow,
  heading,
  caption,
  columns,
  rows,
}: {
  anchorId?: string
  eyebrow?: string
  heading?: string
  caption?: string
  columns: string[]
  rows: Array<{ label: string; cells: string[] }>
}) {
  if (!columns.length || !rows.length) return null

  return (
    <section id={anchorId} className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#E8C4D4]/60 p-6 sm:p-8 shadow-2xs space-y-4">
        {(eyebrow || heading) && (
          <div className="space-y-1.5">
            {eyebrow && (
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#6B2D5C] font-sans">
                {eyebrow}
              </span>
            )}
            {heading && (
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#2B1822]">{heading}</h2>
            )}
          </div>
        )}

        <div className="overflow-x-auto rounded-xl border border-[#E8C4D4]/60">
          <table className="w-full text-left border-collapse font-sans text-xs sm:text-sm">
            {caption && (
              <caption className="px-4 py-2 text-left text-xs text-[#2B1822]/65 bg-[#FBF6F8] border-b border-[#E8C4D4]/50">
                {caption}
              </caption>
            )}
            <thead className="bg-[#FBF6F8] text-[#2B1822]">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold border-b border-[#E8C4D4]/60">
                  Attribute
                </th>
                {columns.map((col, idx) => (
                  <th
                    key={idx}
                    scope="col"
                    className="px-4 py-3 font-bold border-b border-[#E8C4D4]/60"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8C4D4]/40">
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-[#FBF6F8]/60 transition-colors">
                  <th scope="row" className="px-4 py-3 font-semibold text-[#2B1822]">
                    {row.label}
                  </th>
                  {columns.map((_, cIdx) => (
                    <td key={cIdx} className="px-4 py-3 text-[#2B1822]/80">
                      {row.cells[cIdx] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

export function AudienceFitSection({
  anchorId,
  eyebrow = 'WHO IS THIS FOR',
  heading,
  bestForHeading = 'Best For',
  bestForItems,
  whenToUseHeading = 'When To Use',
  whenToUseItems,
  notSuitableHeading = 'Important Suitability Note',
  notSuitableNote,
}: {
  anchorId?: string
  eyebrow?: string
  heading?: string
  bestForHeading?: string
  bestForItems: string[]
  whenToUseHeading?: string
  whenToUseItems: string[]
  notSuitableHeading?: string
  notSuitableNote?: string
}) {
  if (bestForItems.length === 0 && whenToUseItems.length === 0 && !notSuitableNote) return null

  return (
    <section id={anchorId} className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#E8C4D4]/60 p-6 sm:p-8 shadow-2xs space-y-6">
        {(eyebrow || heading) && (
          <div className="space-y-1.5">
            {eyebrow && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#6B2D5C] font-sans">
                <Users className="w-3.5 h-3.5" />
                <span>{eyebrow}</span>
              </span>
            )}
            {heading && (
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#2B1822]">{heading}</h2>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {bestForItems.length > 0 && (
            <div className="rounded-2xl bg-[#FBF6F8] border border-[#E8C4D4]/60 p-5 space-y-2.5">
              <h3 className="text-sm font-bold text-[#6B2D5C] uppercase tracking-wider font-sans">
                {bestForHeading}
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-[#2B1822]/80 font-sans">
                {bestForItems.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#6B2D5C] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {whenToUseItems.length > 0 && (
            <div className="rounded-2xl bg-[#FBF6F8] border border-[#E8C4D4]/60 p-5 space-y-2.5">
              <h3 className="text-sm font-bold text-[#6B2D5C] uppercase tracking-wider font-sans">
                {whenToUseHeading}
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-[#2B1822]/80 font-sans">
                {whenToUseItems.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#6B2D5C] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {notSuitableNote && (
          <div className="rounded-xl bg-[#FDF2F5] border border-[#E8C4D4] p-4 text-xs sm:text-sm text-[#2B1822]/85 font-sans">
            <strong className="text-[#6B2D5C]">{notSuitableHeading}: </strong>
            {notSuitableNote}
          </div>
        )}
      </div>
    </section>
  )
}

export function EeatCredibilitySection({
  anchorId,
  eyebrow = 'PROVENANCE & TRANSPARENCY',
  heading,
  founderName,
  founderRole,
  founderNote,
  founderPhotoUrl,
  founderPhotoAlt,
  sourcingSummary,
  manufacturingOrigin,
  customerOutcomes,
}: {
  anchorId?: string
  eyebrow?: string
  heading?: string
  founderName?: string
  founderRole?: string
  founderNote?: string
  founderPhotoUrl?: string
  founderPhotoAlt?: string
  sourcingSummary?: string
  manufacturingOrigin?: string
  customerOutcomes?: Array<{
    label: string
    summary: string
    photoUrl?: string
    photoAlt?: string
  }>
}) {
  const hasFounderNote = Boolean(founderNote && !founderNote.trim().startsWith('TODO:'))
  const cleanOutcomes = Array.isArray(customerOutcomes)
    ? customerOutcomes.filter((o) => o.label && o.summary && !o.summary.trim().startsWith('TODO:'))
    : []

  if (!hasFounderNote && !sourcingSummary && !manufacturingOrigin && cleanOutcomes.length === 0) {
    return null
  }

  return (
    <section id={anchorId} className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#E8C4D4]/60 p-6 sm:p-8 shadow-2xs space-y-5">
        <div className="space-y-1.5">
          {eyebrow && (
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#6B2D5C] font-sans">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{eyebrow}</span>
            </div>
          )}
          {heading && (
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#2B1822]">{heading}</h2>
          )}
        </div>

        {(sourcingSummary || manufacturingOrigin) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sourcingSummary && (
              <div className="rounded-xl bg-[#FBF6F8] border border-[#E8C4D4]/60 p-4 space-y-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B2D5C] font-sans">
                  Ingredient Transparency
                </h3>
                <p className="text-xs sm:text-sm text-[#2B1822]/80 font-sans leading-relaxed">
                  {sourcingSummary}
                </p>
              </div>
            )}
            {manufacturingOrigin && (
              <div className="rounded-xl bg-[#FBF6F8] border border-[#E8C4D4]/60 p-4 space-y-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B2D5C] font-sans">
                  Dispatch &amp; Origin
                </h3>
                <p className="text-xs sm:text-sm text-[#2B1822]/80 font-sans leading-relaxed">
                  {manufacturingOrigin}
                </p>
              </div>
            )}
          </div>
        )}

        {hasFounderNote && founderNote && (
          <div className="rounded-2xl bg-[#FBF6F8] border border-[#E8C4D4]/60 p-5 flex items-start gap-4">
            {founderPhotoUrl && (
              <div className="relative w-14 h-14 rounded-full overflow-hidden border border-[#E8C4D4] shrink-0">
                <Image
                  src={founderPhotoUrl}
                  alt={founderPhotoAlt || founderName || 'LOVIXA Formulator'}
                  fill
                  className="object-cover"
                  sizes="56px"
                />
              </div>
            )}
            <div className="space-y-1 min-w-0">
              {(founderName || founderRole) && (
                <p className="text-xs font-bold text-[#6B2D5C] font-sans">
                  {founderName}
                  {founderRole ? ` — ${founderRole}` : ''}
                </p>
              )}
              <p className="text-xs sm:text-sm text-[#2B1822]/85 leading-relaxed font-sans">
                {founderNote}
              </p>
            </div>
          </div>
        )}

        {cleanOutcomes.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            {cleanOutcomes.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#FBF6F8] border border-[#E8C4D4]/60 p-4 flex items-start gap-3"
              >
                {item.photoUrl && (
                  <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-[#E8C4D4] shrink-0">
                    <Image
                      src={item.photoUrl}
                      alt={item.photoAlt || item.label}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  </div>
                )}
                <div className="space-y-1 min-w-0">
                  <p className="text-xs font-bold text-[#2B1822] font-sans">{item.label}</p>
                  <p className="text-xs text-[#2B1822]/75 font-sans leading-relaxed">{item.summary}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
