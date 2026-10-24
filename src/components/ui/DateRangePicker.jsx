import React, { useState } from 'react'
import { Calendar } from 'lucide-react'

export function DateRangePicker({
  value = '30d',
  onChange,
  className = '',
}) {
  const [selected, setSelected] = useState(value)

  const presets = [
    { id: '7d', label: '7 Days' },
    { id: '30d', label: '30 Days' },
    { id: '90d', label: '3 Months' },
    { id: '1y', label: '1 Year' },
  ]

  const handleSelect = (id) => {
    setSelected(id)
    onChange?.(id)
  }

  return (
    <div className={`inline-flex items-center gap-1.5 p-1 bg-[#FAF8F2] border border-[#E2DCCB] rounded-xl shadow-xs select-none ${className}`}>
      <div className="pl-2 pr-1 text-[#6B7A70] flex items-center">
        <Calendar size={14} />
      </div>

      <div className="flex items-center gap-1">
        {presets.map((preset) => {
          const isActive = selected === preset.id
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelect(preset.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#254336] text-white shadow-xs'
                  : 'text-[#6B7A70] hover:text-[#1F2A24] hover:bg-[#E8E0CC]/50'
              }`}
            >
              {preset.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default DateRangePicker
