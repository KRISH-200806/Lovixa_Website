import type { Field, FieldHook } from 'payload'
import { validateCmsUrl } from '@/lib/cms/validate-link'
import { formatSlug } from '@/lib/cms/slug'

const ANCHOR_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Validate that a block anchorId (when provided) is URL-safe and unique within the page layout. */
export function validateBlockAnchorId(
  value: unknown,
  context?: { data?: Record<string, unknown> },
): true | string {
  if (value === null || value === undefined || (typeof value === 'string' && value.trim() === '')) {
    return true
  }
  if (typeof value !== 'string') {
    return 'Anchor ID must be a string.'
  }
  const trimmed = value.trim()
  if (!ANCHOR_ID_RE.test(trimmed)) {
    return 'Anchor ID must be URL-safe (lowercase letters, numbers, and hyphens only, e.g. our-purpose).'
  }
  const layout = context?.data?.layout
  if (Array.isArray(layout)) {
    const matches = layout.filter(
      (block) =>
        block &&
        typeof block === 'object' &&
        typeof (block as Record<string, unknown>).anchorId === 'string' &&
        ((block as Record<string, unknown>).anchorId as string).trim() === trimmed,
    )
    if (matches.length > 1) {
      return `Anchor ID "${trimmed}" is already used by another block on this page.`
    }
  }
  return true
}

/** Auto-generate a stable URL-safe anchorId when left blank, deduplicated within the page layout. */
export const populateAnchorIdHook: FieldHook = ({ value, data, siblingData, blockData }) => {
  if (typeof value === 'string' && value.trim().length > 0) {
    return formatSlug(value) || value.trim()
  }

  const source = (blockData || siblingData || {}) as Record<string, unknown>
  const rawSeed =
    (typeof source.heading === 'string' && source.heading) ||
    (typeof source.title === 'string' && source.title) ||
    (typeof source.badge === 'string' && source.badge) ||
    (typeof source.eyebrow === 'string' && source.eyebrow) ||
    (typeof source.blockType === 'string' && source.blockType) ||
    'section'

  const base = formatSlug(rawSeed).slice(0, 48) || 'section'
  const layout = Array.isArray(data?.layout) ? data.layout : []
  const taken = new Set<string>()
  for (const item of layout) {
    if (!item || typeof item !== 'object' || item === source) continue
    const existing = (item as Record<string, unknown>).anchorId
    if (typeof existing === 'string' && existing.trim()) {
      taken.add(existing.trim())
    }
  }

  if (!taken.has(base)) return base
  let i = 2
  while (taken.has(`${base}-${i}`)) i += 1
  return `${base}-${i}`
}

export function anchorIdField(): Field {
  return {
    name: 'anchorId',
    type: 'text',
    label: 'Section Anchor ID',
    hooks: {
      beforeValidate: [populateAnchorIdHook],
    },
    validate: (val: unknown, { data }: { data?: unknown }) =>
      validateBlockAnchorId(val, { data: data as Record<string, unknown> }),
    admin: {
      description:
        'URL-safe anchor for deep links (e.g. #our-purpose). Auto-generated if left blank; must be unique on this page.',
      placeholder: 'e.g. our-purpose',
    },
  }
}

export function cmsLinkField(opts: {
  name: string
  label: string
  defaultValue?: string
  required?: boolean
  placeholder?: string
  description?: string
}): Field {
  return {
    name: opts.name,
    type: 'text',
    required: opts.required,
    label: opts.label,
    defaultValue: opts.defaultValue,
    validate: (val: unknown) => validateCmsUrl(val, { required: opts.required }),
    admin: {
      placeholder: opts.placeholder || '/products or https://...',
      description:
        opts.description ||
        'Internal path starting with "/" (e.g. /products) or external "https://" URL.',
    },
  }
}

export const ROW_LABEL_COMPONENT = '@/components/admin/BlockRowLabel#BlockRowLabel'
