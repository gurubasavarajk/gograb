import React from 'react'

/**
 * Illustrated Botanical Image Placeholder
 * Replaces missing/empty product & store images with soft botanical line art
 * on cream or sage tiles, completely compliant with the Zero Mock Data rule.
 */
export default function ImagePlaceholder({
  theme = 'cream', // 'cream' | 'sage' | 'forest'
  aspect = 'square', // 'square' | 'video' | 'banner' | 'auto'
  label = 'Local Handcrafted Item',
  className = '',
}) {
  const themes = {
    cream: {
      bg: 'bg-[#FAF8F2]',
      border: 'border-[#E2DCCB]',
      stem: '#6B8F71',
      leaf: '#254336',
      text: 'text-[#6B7A70]',
    },
    sage: {
      bg: 'bg-[#EBF1EB]',
      border: 'border-[#CCDCCC]',
      stem: '#254336',
      leaf: '#6B8F71',
      text: 'text-[#254336]',
    },
    forest: {
      bg: 'bg-[#254336]',
      border: 'border-[#1B3127]',
      stem: '#E8E0CC',
      leaf: '#6B8F71',
      text: 'text-[#FAF8F2]',
    },
  }[theme] || themes.cream

  const aspectClasses = {
    square: 'aspect-square',
    video: 'aspect-video',
    banner: 'aspect-[3/1]',
    auto: 'w-full h-full',
  }[aspect] || 'aspect-square'

  return (
    <div
      className={`relative w-full ${aspectClasses} ${themes.bg} border ${themes.border} rounded-2xl flex flex-col items-center justify-center p-4 overflow-hidden select-none ${className}`}
      aria-label={label}
    >
      {/* Background Soft Geometry */}
      <div className="absolute inset-0 bg-radial from-white/40 to-transparent pointer-events-none" />

      {/* Botanical Line Art SVG */}
      <svg
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-16 h-16 sm:w-20 sm:h-20 transition-transform duration-500 hover:scale-105"
      >
        {/* Pot / Base Arc */}
        <path
          d="M28 58C28 64 52 64 52 58L55 46H25L28 58Z"
          fill={themes.leaf}
          fillOpacity="0.12"
          stroke={themes.stem}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Main Central Stem */}
        <path
          d="M40 46V16"
          stroke={themes.stem}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Top Bud Leaf */}
        <path
          d="M40 16C37 12 40 8 40 8C40 8 43 12 40 16Z"
          fill={themes.leaf}
          stroke={themes.stem}
          strokeWidth="1.2"
        />
        {/* Left Upper Leaf */}
        <path
          d="M40 24C32 23 28 29 28 29C28 29 35 32 40 27"
          fill={themes.leaf}
          fillOpacity="0.22"
          stroke={themes.stem}
          strokeWidth="1.2"
        />
        {/* Right Upper Leaf */}
        <path
          d="M40 28C48 27 52 33 52 33C52 33 45 36 40 31"
          fill={themes.leaf}
          fillOpacity="0.22"
          stroke={themes.stem}
          strokeWidth="1.2"
        />
        {/* Left Lower Leaf */}
        <path
          d="M40 36C30 35 25 42 25 42C25 42 33 45 40 39"
          fill={themes.leaf}
          fillOpacity="0.28"
          stroke={themes.stem}
          strokeWidth="1.2"
        />
        {/* Right Lower Leaf */}
        <path
          d="M40 40C50 39 55 46 55 46C55 46 47 49 40 43"
          fill={themes.leaf}
          fillOpacity="0.28"
          stroke={themes.stem}
          strokeWidth="1.2"
        />
      </svg>

      {label && (
        <span className={`text-[11px] sm:text-xs font-medium tracking-wide text-center mt-2 ${themes.text} line-clamp-1 max-w-[85%]`}>
          {label}
        </span>
      )}
    </div>
  )
}
