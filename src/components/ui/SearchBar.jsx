import React, { useState } from 'react'
import { Search, X } from 'lucide-react'

/**
 * Standard Go Grab SearchBar
 *
 * Requirements:
 * - Pill shape (rounded-full).
 * - Fixed height: 48px default (h-12), 44px on compact mobile.
 * - Leading search icon: positioned 14px from left, 20px size, pointer-events: none.
 * - Input: left padding 44px (pl-[44px]) so placeholder and typed text never overlap icon.
 * - Trailing controls:
 *   - Clear (X) button: visible ONLY when query text exists, min 36px tap area.
 *   - Round search submit button: inside the pill, round, 36px size, forest green.
 *   - Input right padding: 88px (dual trailing) or 48px (single search button) so typed
 *     text NEVER goes under the buttons.
 * - Placeholder: muted color, single line, ellipsis on overflow.
 */
export function SearchBar({
  value = '',
  onChange,
  onSearch,
  placeholder = 'Search local shops, products, crafts...',
  size = 'md', // 'sm' | 'md' | 'lg'
  autoFocus = false,
  className = '',
}) {
  const [internalValue, setInternalValue] = useState(value)
  const query = onChange ? value : internalValue
  const hasText = Boolean(query && query.length > 0)

  const handleInput = (e) => {
    const val = e.target.value
    if (onChange) onChange(e)
    else setInternalValue(val)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSearch?.(query)
  }

  const handleClear = () => {
    if (onChange) {
      onChange({ target: { value: '' } })
    } else {
      setInternalValue('')
    }
    onSearch?.('')
  }

  const heights = {
    sm: 'h-11 text-xs',
    md: 'h-12 text-sm',
    lg: 'h-14 text-base',
  }[size] || 'h-12 text-sm'

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className={`relative flex items-center w-full bg-[#FAF8F2] border border-[#E2DCCB] rounded-full shadow-soft hover:border-[#6B8F71]/60 focus-within:border-[#254336] focus-within:ring-2 focus-within:ring-[#6B8F71]/30 transition-all duration-200 ${heights} ${className}`}
    >
      {/* Leading Search Icon */}
      <div className="absolute left-[14px] top-1/2 -translate-y-1/2 text-[#6B7A70] pointer-events-none flex items-center justify-center w-5 h-5 z-10">
        <Search size={20} aria-hidden="true" />
      </div>

      {/* Search Input */}
      <input
        type="search"
        value={query}
        onChange={handleInput}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className={`w-full h-full bg-transparent text-[#1F2A24] placeholder:text-[#6B7A70]/70 placeholder:truncate outline-none font-sans pl-11 ${
          hasText ? 'pr-24' : 'pr-14'
        }`}
      />

      {/* Trailing Controls: Clear (X) button + Round Search Submit Button */}
      <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1 z-10">
        {hasText && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search query"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#6B7A70] hover:text-[#1F2A24] hover:bg-[#E8E0CC]/50 transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        )}

        <button
          type="submit"
          aria-label="Submit search"
          className="w-9 h-9 rounded-full bg-[#254336] text-white flex items-center justify-center hover:bg-[#1D362B] transition-transform active:scale-95 cursor-pointer shadow-xs shrink-0"
        >
          <Search size={16} />
        </button>
      </div>
    </form>
  )
}

export default SearchBar
