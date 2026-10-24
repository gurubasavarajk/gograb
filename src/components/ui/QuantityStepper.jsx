import React from 'react'
import { Minus, Plus } from 'lucide-react'

export function QuantityStepper({
  value = 1,
  onChange,
  min = 1,
  max = 99,
  size = 'md', // 'sm' | 'md'
  disabled = false,
  className = '',
}) {
  const handleDecrement = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (value > min) onChange?.(value - 1)
  }

  const handleIncrement = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (value < max) onChange?.(value + 1)
  }

  const heights = size === 'sm' ? 'h-8 text-xs' : 'h-10 text-sm'
  const btnSizes = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8'

  return (
    <div
      className={`inline-flex items-center gap-1 bg-[#FAF8F2] border border-[#E2DCCB] rounded-xl p-1 select-none ${heights} ${className}`}
    >
      <button
        type="button"
        onClick={handleDecrement}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
        className={`flex items-center justify-center rounded-lg bg-[#E8E0CC] text-[#254336] hover:bg-[#D9CEB2] transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 cursor-pointer ${btnSizes}`}
      >
        <Minus size={size === 'sm' ? 12 : 14} />
      </button>

      <span className="w-8 sm:w-10 text-center font-bold font-sans text-[#1F2A24]">
        {value}
      </span>

      <button
        type="button"
        onClick={handleIncrement}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
        className={`flex items-center justify-center rounded-lg bg-[#254336] text-white hover:bg-[#1D362B] transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 cursor-pointer ${btnSizes}`}
      >
        <Plus size={size === 'sm' ? 12 : 14} />
      </button>
    </div>
  )
}

export default QuantityStepper
