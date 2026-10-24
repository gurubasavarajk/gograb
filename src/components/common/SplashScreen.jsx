import { useState, useEffect } from 'react'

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
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-gradient-to-br from-[#254336] via-[#1e382d] to-[#14261f] text-white transition-opacity duration-400 ease-out pointer-events-none select-none ${
        fadingOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

      {/* Main Animated Logo & Brand Container */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 animate-fade-in">
        {/* Animated Icon Badge */}
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-tr from-emerald-500 to-[#DDE5DE] p-0.5 shadow-2xl mb-5 transform transition-transform duration-700 hover:scale-105">
          <div className="w-full h-full rounded-[22px] bg-[#254336] flex items-center justify-center text-white font-serif text-4xl sm:text-5xl font-black tracking-tight shadow-inner">
            <span className="text-[#DDE5DE]">G</span>
          </div>
        </div>

        {/* Wordmark: Go Grab */}
        <h1 className="font-serif text-4xl sm:text-6xl font-bold tracking-tight text-white mb-2">
          Go <span className="text-emerald-400">Grab</span>
        </h1>

        {/* Subtitle / Tagline */}
        <p className="text-xs sm:text-sm font-medium text-emerald-200/90 tracking-widest uppercase">
          Local Commerce • Empowered
        </p>

        {/* Subtle Loading Pulse */}
        <div className="mt-8 flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <div className="w-2 h-2 rounded-full bg-emerald-400/60" />
          <div className="w-2 h-2 rounded-full bg-emerald-400/30" />
        </div>
      </div>
    </div>
  )
}
