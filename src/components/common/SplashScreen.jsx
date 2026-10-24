import React, { useState, useEffect } from 'react'
import Logo from './Logo'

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
        {/* White/Cream rounded card holding full logo */}
        <div className="bg-[#FAF8F2] rounded-3xl p-6 sm:p-8 shadow-2xl border border-white/25 flex flex-col items-center justify-center mb-6 animate-scale-in">
          <Logo variant="full" size="xl" alt="Go Grab" />
        </div>

        {/* Tagline: Start Local. Shop Across India. */}
        <p className="text-xs sm:text-sm font-sans font-semibold text-[#E8E0CC] tracking-widest uppercase opacity-95 animate-fade-in">
          Start Local. Shop Across India.
        </p>

        {/* Micro Botanical Dots */}
        <div className="mt-6 flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-[#E8E0CC]" />
          <div className="w-2 h-2 rounded-full bg-[#6B8F71]" />
          <div className="w-1.5 h-1.5 rounded-full bg-[#E8E0CC]" />
        </div>
      </div>
    </div>
  )
}
