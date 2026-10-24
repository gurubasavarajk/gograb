import React, { forwardRef } from 'react'
import { ChevronDown } from 'lucide-react'

export const Select = forwardRef(function Select(
  {
    label,
    error,
    helperText,
    id,
    name,
    options = [],
    required = false,
    className = '',
    containerClassName = '',
    children,
    ...props
  },
  ref
) {
  const selectId = id || name || `select-${Math.random().toString(36).substring(2, 9)}`

  return (
    <div className={`w-full flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label
          htmlFor={selectId}
          className="text-xs font-semibold tracking-wide text-[#1F2A24] flex items-center justify-between"
        >
          <span>
            {label}
            {required && <span className="text-[#F78B83] ml-1">*</span>}
          </span>
        </label>
      )}

      <div className="relative flex items-center w-full">
        <select
          ref={ref}
          id={selectId}
          name={name}
          required={required}
          aria-invalid={Boolean(error)}
          className={`w-full h-11 bg-[#FAF8F2] text-[#1F2A24] border rounded-xl text-sm pl-3.5 pr-10 appearance-none transition-all duration-200 outline-none cursor-pointer ${
            error
              ? 'border-[#F78B83] focus:border-[#F78B83] focus:ring-2 focus:ring-[#F78B83]/30'
              : 'border-[#E2DCCB] hover:border-[#6B8F71]/60 focus:border-[#254336] focus:ring-2 focus:ring-[#6B8F71]/30 focus:bg-white'
          } ${className}`}
          {...props}
        >
          {options.length > 0
            ? options.map((opt) => (
                <option key={opt.value ?? opt} value={opt.value ?? opt}>
                  {opt.label ?? opt}
                </option>
              ))
            : children}
        </select>
        <ChevronDown
          size={16}
          className="absolute right-3.5 text-[#6B7A70] pointer-events-none"
          aria-hidden="true"
        />
      </div>

      {error ? (
        <p className="text-xs text-[#C53030] font-medium">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-[#6B7A70]">{helperText}</p>
      ) : null}
    </div>
  )
})

export default Select
