import React, { useState, useEffect } from 'react'

export default function SplashScreen() {
  const [visible, setVisible] = useState(false)
  const [fadingOut, setFadingOut] = useState(false)

  useEffect(() => {
    // Check if splash has already been shown during this browser session
    const hasShown = sessionStorage.getItem('gograb_splash_shown')
    if (hasShown) {
      return
    }

    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches

    // Mark as shown for this browser session immediately
    sessionStorage.setItem('gograb_splash_shown', 'true')
    setVisible(true)

    const displayDuration = prefersReducedMotion ? 600 : 2000
    const fadeDuration = 400

    // Transition to fade-out after displayDuration
    const fadeTimer = setTimeout(() => {
      setFadingOut(true)
    }, displayDuration)

    // Complete removal from DOM after fadeDuration
    const removeTimer = setTimeout(() => {
      setVisible(false)
    }, displayDuration + fadeDuration)

    // Hard safety timer: ensure splash never stays more than 3000ms under any circumstance
    const safetyTimer = setTimeout(() => {
      setVisible(false)
    }, 3000)

    return () => {
      clearTimeout(fadeTimer)
      clearTimeout(removeTimer)
      clearTimeout(safetyTimer)
    }
  }, [])

  if (!visible) return null

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Go Grab Loading Screen"
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#254336] text-[#FAF8F2] transition-opacity duration-400 ease-out pointer-events-none select-none ${
        fadingOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Subtle organic radial gradient glow */}
      <div className="absolute inset-0 bg-radial from-[#315746] via-[#254336] to-[#1B3127] opacity-80" />

      {/* Main Animated Logo & Brand Container */}
      <div className="relative z-10 flex flex-col items-center text-center px-6">
        {/* Cream Map Pin & Leaf Emblem Draw-In */}
        <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-[#FAF8F2] shadow-lift p-3 flex items-center justify-center mb-5 animate-slide-up">
          <svg
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full"
            aria-hidden="true"
          >
            {/* Map Pin */}
            <path
              d="M16 3C10.477 3 6 7.477 6 13C6 19.5 16 29 16 29C16 29 26 19.5 26 13C26 7.477 21.523 3 16 3Z"
              fill="#254336"
            />
            {/* Embedded Botanical Leaf */}
            <path
              d="M16 8C13.2 10.5 12 14.5 14 17.5C14.8 16.5 16 15 17.5 14.5C17.5 14.5 16.8 17 14.8 18.5C16.8 19 19 18 20 15C20.5 12.5 18.8 9.5 16 8Z"
              fill="#6B8F71"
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

        {/* Wordmark: Go Grab in Playfair Display */}
        <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-[#FAF8F2] mb-2 animate-fade-in">
          Go Grab
        </h1>

        {/* Tagline: Start Local. Shop Across India. */}
        <p className="text-xs sm:text-sm font-sans font-medium text-[#E8E0CC] tracking-widest uppercase opacity-90 animate-fade-in">
          Start Local. Shop Across India.
        </p>

        {/* Micro Botanical Dots */}
        <div className="mt-8 flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-[#E8E0CC]" />
          <div className="w-2 h-2 rounded-full bg-[#6B8F71]" />
          <div className="w-1.5 h-1.5 rounded-full bg-[#E8E0CC]" />
        </div>
      </div>
    </div>
  )
}
