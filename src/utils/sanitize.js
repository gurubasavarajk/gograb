import DOMPurify from 'dompurify'

/**
 * Sanitize a string value to prevent XSS.
 * Use before rendering any user-generated content as HTML.
 */
export function sanitize(dirty) {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'br', 'p', 'ul', 'ol', 'li'],
    ALLOWED_ATTR: [],
  })
}

/**
 * Strip ALL HTML tags — use for plain-text display contexts.
 */
export function sanitizePlain(dirty) {
  return DOMPurify.sanitize(dirty, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] })
}
