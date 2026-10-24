import React from 'react'
import { Link } from 'react-router-dom'

/**
 * Go Grab Official Logo Component
 *
 * Uses official brand assets in /public/logo/:
 * - 'full': /logo/logo-full.png (800x1011, vertical emblem + wordmark)
 * - 'horizontal': /logo/logo-horizontal.png (1200x351, header/footer/sidebar)
 * - 'wordmark': /logo/logo-wordmark.png (800x156, wide text mark)
 * - 'icon': /logo/logo-icon.png (512x512, map-pin + botanical leaf square emblem)
 *
 * Requirements:
 * - Multi-colored transparent background: must sit on light surfaces (white or cream).
 * - On dark green areas (splash, vendor drawer, auth side panel), automatically wraps
 *   in a white rounded card with padding when `onDark={true}`.
 * - Header heights: 36-44px desktop, 28-32px mobile with explicit width & height.
 */

const LOGO_SRC = {
  full: '/logo/logo-full.png',
  horizontal: '/logo/logo-horizontal.png',
  wordmark: '/logo/logo-wordmark.png',
  icon: '/logo/logo-icon.png',
}

// Aspect ratios (width / height)
// full: 800 / 1011 = 0.791
// horizontal: 1200 / 351 = 3.419
// wordmark: 800 / 156 = 5.128
// icon: 512 / 512 = 1.0

const DIMENSIONS = {
  horizontal: {
    sm: { height: 28, width: 96 },   // Mobile compact
    md: { height: 36, width: 123 },  // Mobile default / Tablet
    lg: { height: 42, width: 144 },  // Desktop default (36-44px)
    xl: { height: 50, width: 171 },
  },
  full: {
    sm: { height: 70, width: 55 },
    md: { height: 100, width: 79 },
    lg: { height: 140, width: 111 },
    xl: { height: 180, width: 142 },
  },
  wordmark: {
    sm: { height: 20, width: 103 },
    md: { height: 26, width: 133 },
    lg: { height: 32, width: 164 },
    xl: { height: 40, width: 205 },
  },
  icon: {
    sm: { height: 28, width: 28 },
    md: { height: 36, width: 36 },
    lg: { height: 44, width: 44 },
    xl: { height: 56, width: 56 },
  },
}

export default function Logo({
  variant = 'horizontal',
  size = 'md',
  onDark = false,
  asLink = false,
  to = '/',
  alt = 'Go Grab',
  className = '',
  imgClassName = '',
}) {
  const selectedVariant = LOGO_SRC[variant] ? variant : 'horizontal'
  const src = LOGO_SRC[selectedVariant]
  const sizeMap = DIMENSIONS[selectedVariant] || DIMENSIONS.horizontal
  const dims = sizeMap[size] || sizeMap.md

  const imgElement = (
    <img
      src={src}
      alt={alt}
      width={dims.width}
      height={dims.height}
      style={{
        width: `${dims.width}px`,
        height: `${dims.height}px`,
        objectFit: 'contain',
        display: 'block',
      }}
      className={`shrink-0 transition-opacity select-none ${imgClassName}`}
      loading="eager"
      decoding="async"
    />
  )

  const content = onDark ? (
    <div
      className={`inline-flex items-center justify-center bg-white rounded-2xl shadow-sm border border-[#E2DCCB]/60 p-2.5 transition-transform hover:scale-[1.02] ${className}`}
    >
      {imgElement}
    </div>
  ) : (
    <div className={`inline-flex items-center justify-center ${className}`}>
      {imgElement}
    </div>
  )

  if (asLink) {
    return (
      <Link
        to={to}
        aria-label="Go Grab Home"
        className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#254336] rounded-xl transition-opacity hover:opacity-95"
      >
        {content}
      </Link>
    )
  }

  return content
}

export { Logo }
