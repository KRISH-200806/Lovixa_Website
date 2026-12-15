/**
 * Validates CMS navigation / CTA links stored in Payload Admin globals.
 * Internal paths must start with a single `/` (rejecting protocol-relative `//`);
 * external URLs must start with `https://`.
 */
export function isValidCmsHref(value: unknown): boolean {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  if (!trimmed) return false
  if (trimmed.startsWith('https://')) return true
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true
  return false
}

/** Payload `validate` callback for optional or required CMS URL fields. */
export function validateCmsUrl(
  value: unknown,
  options: { required?: boolean } = {},
): true | string {
  if (value === null || value === undefined || (typeof value === 'string' && value.trim() === '')) {
    return options.required ? 'URL is required' : true
  }
  if (!isValidCmsHref(value)) {
    return 'Internal links must start with "/" and external links must start with "https://"'
  }
  return true
}
