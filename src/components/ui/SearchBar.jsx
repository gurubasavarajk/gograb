import React, { useState } from 'react'
import { Search, X } from 'lucide-react'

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
    sm: 'h-10 text-xs',
    md: 'h-11 sm:h-12 text-sm',
    lg: 'h-13 sm:h-14 text-base',
  }[size] || 'h-11 sm:h-12 text-sm'

  const btnSizes = {
    sm: 'w-8 h-8',
    md: 'w-9 h-9 sm:w-10 sm:h-10',
    lg: 'w-11 h-11 sm:w-12 sm:h-12',
  }[size] || 'w-9 h-9 sm:w-10 sm:h-10'

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className={`relative flex items-center w-full bg-[#FAF8F2] border border-[#E2DCCB] rounded-full shadow-soft hover:border-[#6B8F71]/60 focus-within:border-[#254336] focus-within:ring-2 focus-within:ring-[#6B8F71]/30 transition-all duration-200 pl-4 pr-1.5 ${heights} ${className}`}
    >
      <Search
        size={size === 'lg' ? 20 : 18}
        className="text-[#6B7A70] shrink-0 mr-2.5 pointer-events-none"
        aria-hidden="true"
      />

      <input
        type="search"
        value={query}
        onChange={handleInput}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="w-full bg-transparent text-[#1F2A24] placeholder-[#6B7A70]/60 outline-none pr-2 font-sans"
      />

      {query && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="text-[#6B7A70] hover:text-[#1F2A24] p-1 mr-1 transition-colors"
        >
          <X size={16} />
        </button>
      )}

      <button
        type="submit"
        aria-label="Submit search"
        className={`shrink-0 rounded-full bg-[#254336] text-white flex items-center justify-center hover:bg-[#1D362B] transition-transform active:scale-95 cursor-pointer shadow-xs ${btnSizes}`}
      >
        <Search size={size === 'lg' ? 18 : 16} />
      </button>
    </form>
  )
}

export default SearchBar
