import DOMPurify from 'dompurify'

let cachedPurifier = null

function getPurifier() {
  if (cachedPurifier) return cachedPurifier

  const win = typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis.window : null)

  try {
    const fn = DOMPurify?.default || DOMPurify
    if (typeof fn === 'function' && win && win.document) {
      const instance = fn(win)
      if (instance && typeof instance.sanitize === 'function') {
        cachedPurifier = instance
        return cachedPurifier
      }
    }
    if (fn && typeof fn.sanitize === 'function') {
      cachedPurifier = fn
      return cachedPurifier
    }
  } catch {
    // ignore and use fallback
  }

  // Fallback: Robust HTML tag and script stripper
  cachedPurifier = {
    sanitize: (str) => {
      if (!str || typeof str !== 'string') return ''
      let text = str.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      text = text.replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
      text = text.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
      text = text.replace(/<[^>]+>/g, '')
      return text.trim()
    },
  }
  return cachedPurifier
}

/**
 * Sanitize a string value to prevent XSS.
 * Use before rendering any user-generated content as HTML.
 */
export function sanitize(dirty) {
  if (!dirty || typeof dirty !== 'string') return ''
  const p = getPurifier()
  return p.sanitize(dirty, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'br', 'p', 'ul', 'ol', 'li'],
    ALLOWED_ATTR: [],
  })
}

/**
 * Strip ALL HTML tags — use for plain-text display contexts.
 */
export function sanitizePlain(dirty) {
  if (!dirty || typeof dirty !== 'string') return ''
  const p = getPurifier()
  return p.sanitize(dirty, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] })
}
