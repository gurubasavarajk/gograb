import React from 'react'

/**
 * Official Go Grab Logo Component
 * Map pin containing a botanical leaf, with Playfair Display wordmark.
 * Supports:
 * - variant="customer": Logo + "Go Grab" + "Local. Together."
 * - variant="vendor": Logo + "Go Grab" + "Vendor Portal"
 * - variant="compact": Just emblem + "Go Grab"
 * - variant="emblem": Just the pin-leaf SVG
 */
export default function GoGrabLogo({
  variant = 'customer',
  size = 'md', // sm, md, lg, xl
  light = false,
  className = '',
}) {
  const emblemSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-11 h-11',
    xl: 'w-14 h-14',
  }

  const titleSizes = {
    sm: 'text-lg',
    md: 'text-xl sm:text-2xl',
    lg: 'text-2xl sm:text-3xl',
    xl: 'text-3xl sm:text-4xl',
  }

  const primaryColor = light ? '#FAF8F2' : '#254336'
  const accentColor = light ? '#E8E0CC' : '#6B8F71'
  const textColor = light ? '#FAF8F2' : '#1F2A24'
  const subtextColor = light ? '#E8E0CC' : '#6B7A70'

  // Map pin with embedded leaf SVG
  const emblem = (
    <div
      className={`relative flex items-center justify-center shrink-0 ${emblemSizes[size] || emblemSizes.md} rounded-xl shadow-xs transition-transform hover:scale-105`}
      style={{
        backgroundColor: light ? 'rgba(255, 255, 255, 0.15)' : '#FAF8F2',
        border: `1.5px solid ${accentColor}`,
      }}
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-4/5 h-4/5"
        aria-hidden="true"
      >
        {/* Map Pin Path */}
        <path
          d="M16 3C10.477 3 6 7.477 6 13C6 19.5 16 29 16 29C16 29 26 19.5 26 13C26 7.477 21.523 3 16 3Z"
          fill={primaryColor}
        />
        {/* Inner Botanical Leaf */}
        <path
          d="M16 8C13.2 10.5 12 14.5 14 17.5C14.8 16.5 16 15 17.5 14.5C17.5 14.5 16.8 17 14.8 18.5C16.8 19 19 18 20 15C20.5 12.5 18.8 9.5 16 8Z"
          fill={accentColor}
        />
        {/* Leaf Vein Stem */}
        <path
          d="M13.5 18C15 16 17 13 18.5 10"
          stroke="#FAF8F2"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )

  if (variant === 'emblem') {
    return <div className={`inline-flex items-center ${className}`}>{emblem}</div>
  }

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 ${className}`}>
      {emblem}
      <div className="flex flex-col text-left leading-none">
        <span
          className={`font-serif font-bold tracking-tight ${titleSizes[size] || titleSizes.md}`}
          style={{ color: textColor }}
        >
          Go Grab
        </span>
        {variant === 'customer' && (
          <span
            className="text-[10px] sm:text-[11px] font-sans font-medium tracking-wider uppercase mt-0.5"
            style={{ color: subtextColor }}
          >
            Local. Together.
          </span>
        )}
        {variant === 'vendor' && (
          <span
            className="text-[10px] sm:text-[11px] font-sans font-semibold tracking-wider uppercase mt-0.5"
            style={{ color: accentColor }}
          >
            Vendor Portal
          </span>
        )}
      </div>
    </div>
  )
}
