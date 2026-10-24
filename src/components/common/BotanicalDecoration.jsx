import React from 'react'

/**
 * Light botanical line-art vector flourishes for hero corners, empty states, and cards.
 */
export function BotanicalFlourish({
  position = 'top-right', // 'top-right', 'top-left', 'bottom-right', 'bottom-left'
  className = '',
  color = '#6B8F71',
  opacity = 0.25,
}) {
  const rotation = {
    'top-right': 'rotate-0',
    'bottom-right': 'rotate-90',
    'bottom-left': 'rotate-180',
    'top-left': '-rotate-90',
  }[position] || 'rotate-0'

  return (
    <div
      className={`absolute pointer-events-none ${rotation} ${className}`}
      style={{ opacity }}
      aria-hidden="true"
    >
      <svg
        width="96"
        height="96"
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-20 h-20 sm:w-24 sm:h-24"
      >
        {/* Curving Branch */}
        <path
          d="M12 84C24 64 48 40 84 12"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Leaf 1 */}
        <path
          d="M32 60C30 50 36 42 46 44C46 54 40 62 32 60Z"
          fill={color}
          fillOpacity="0.18"
          stroke={color}
          strokeWidth="1.2"
        />
        {/* Leaf 2 */}
        <path
          d="M52 40C50 30 56 22 66 24C66 34 60 42 52 40Z"
          fill={color}
          fillOpacity="0.18"
          stroke={color}
          strokeWidth="1.2"
        />
        {/* Leaf 3 */}
        <path
          d="M72 20C70 12 76 6 84 8C84 16 78 22 72 20Z"
          fill={color}
          fillOpacity="0.25"
          stroke={color}
          strokeWidth="1.2"
        />
        {/* Leaf 4 (opposite) */}
        <path
          d="M44 68C52 68 58 74 56 84C46 84 40 76 44 68Z"
          fill={color}
          fillOpacity="0.18"
          stroke={color}
          strokeWidth="1.2"
        />
        {/* Leaf 5 */}
        <path
          d="M64 48C72 48 78 54 76 64C66 64 60 56 64 48Z"
          fill={color}
          fillOpacity="0.18"
          stroke={color}
          strokeWidth="1.2"
        />
      </svg>
    </div>
  )
}

/**
 * Botanical Leaf Crest for centerpieces and headers
 */
export function BotanicalCrest({ color = '#254336', className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-2 ${className}`} aria-hidden="true">
      <svg width="28" height="14" viewBox="0 0 28 14" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M28 7C20 7 14 1 14 1C14 1 8 7 0 7C8 7 14 13 14 13C14 13 20 7 28 7Z" fill={color} fillOpacity="0.2" />
        <path d="M2 7H26" stroke={color} strokeWidth="1" strokeLinecap="round" />
      </svg>
    </div>
  )
}

export default BotanicalFlourish
