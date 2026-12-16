import React from 'react'

export function LastUpdatedStamp({
  date,
  className = '',
}: {
  date?: string | null
  className?: string
}) {
  if (!date) return null
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return null

  const formatted = parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <p className={`text-[11px] text-[#2B1822]/75 font-sans ${className}`}>
      Last updated:{' '}
      <time dateTime={parsed.toISOString()}>{formatted}</time>
    </p>
  )
}
