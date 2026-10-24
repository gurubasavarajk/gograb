import React, { forwardRef } from 'react'
import { Check } from 'lucide-react'

export const Checkbox = forwardRef(function Checkbox(
  {
    label,
    description,
    id,
    checked = false,
    onChange,
    disabled = false,
    className = '',
    ...props
  },
  ref
) {
  const checkboxId = id || `check-${Math.random().toString(36).substring(2, 9)}`

  return (
    <label
      htmlFor={checkboxId}
      className={`inline-flex items-start gap-3 select-none cursor-pointer ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      } ${className}`}
    >
      <div className="relative flex items-center justify-center mt-0.5">
        <input
          ref={ref}
          type="checkbox"
          id={checkboxId}
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          className="sr-only peer"
          {...props}
        />
        <div className="w-5 h-5 rounded-md border border-[#E2DCCB] bg-[#FAF8F2] peer-checked:bg-[#254336] peer-checked:border-[#254336] peer-focus-visible:ring-2 peer-focus-visible:ring-[#6B8F71] transition-all duration-150 flex items-center justify-center">
          {checked && <Check size={14} className="text-white stroke-[2.5]" />}
        </div>
      </div>
      {(label || description) && (
        <div className="flex flex-col text-left leading-tight">
          {label && <span className="text-sm font-medium text-[#1F2A24]">{label}</span>}
          {description && <span className="text-xs text-[#6B7A70] mt-0.5">{description}</span>}
        </div>
      )}
    </label>
  )
})

export const Toggle = forwardRef(function Toggle(
  {
    label,
    description,
    id,
    checked = false,
    onChange,
    disabled = false,
    className = '',
    ...props
  },
  ref
) {
  const toggleId = id || `toggle-${Math.random().toString(36).substring(2, 9)}`

  return (
    <label
      htmlFor={toggleId}
      className={`inline-flex items-center justify-between gap-4 select-none cursor-pointer ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      } ${className}`}
    >
      {(label || description) && (
        <div className="flex flex-col text-left leading-tight">
          {label && <span className="text-sm font-medium text-[#1F2A24]">{label}</span>}
          {description && <span className="text-xs text-[#6B7A70] mt-0.5">{description}</span>}
        </div>
      )}
      <div className="relative inline-flex items-center shrink-0">
        <input
          ref={ref}
          type="checkbox"
          id={toggleId}
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          className="sr-only peer"
          {...props}
        />
        <div className="w-11 h-6 bg-[#E2DCCB] peer-checked:bg-[#254336] rounded-full peer-focus-visible:ring-2 peer-focus-visible:ring-[#6B8F71] transition-colors duration-200" />
        <div
          className={`absolute left-0.5 w-5 h-5 bg-white rounded-full shadow-xs transition-transform duration-200 ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </div>
    </label>
  )
})

export default Checkbox
