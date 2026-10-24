import React, { forwardRef } from 'react'
import { ChevronDown } from 'lucide-react'

/**
 * Standard Go Grab Select Dropdown
 *
 * Requirements:
 * - Position relative wrapper, full width, box-sizing: border-box.
 * - Min height 44px (h-11), consistent horizontal padding 16px (pl-4).
 * - Custom chevron icon on right: 14px from right, 18px size, pointer-events: none.
 * - Right padding of 44px (pr-[44px]) so selected option text NEVER touches chevron.
 * - Standard label 8px above (mb-2), 14px medium weight.
 * - Error/helper text 6px below (mt-1.5), text-xs, break-words.
 */
export const Select = forwardRef(function Select(
  {
    label,
    error,
    helperText,
    id,
    name,
    options = [],
    required = false,
    leftIcon: LeftIcon,
    className = '',
    containerClassName = '',
    children,
    ...props
  },
  ref
) {
  const selectId = id || name || `select-${Math.random().toString(36).substring(2, 9)}`

  return (
    <div className={`w-full flex flex-col ${containerClassName}`}>
      {label && (
        <label
          htmlFor={selectId}
          className="text-sm font-medium text-[#1F2A24] mb-2 flex items-center justify-between select-none"
        >
          <span>
            {label}
            {required && <span className="text-[#C53030] ml-1" aria-hidden="true">*</span>}
          </span>
        </label>
      )}

      <div className="relative flex items-center w-full">
        {LeftIcon && (
          <div className="absolute left-[14px] top-1/2 -translate-y-1/2 text-[#6B7A70] pointer-events-none flex items-center justify-center w-5 h-5 z-10">
            <LeftIcon size={18} />
          </div>
        )}

        <select
          ref={ref}
          id={selectId}
          name={name}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${selectId}-error` : helperText ? `${selectId}-helper` : undefined}
          className={`w-full min-h-[44px] h-11 bg-[#FAF8F2] text-[#1F2A24] border rounded-xl text-sm ${
            LeftIcon ? 'pl-11' : 'pl-4'
          } pr-11 appearance-none transition-all duration-200 outline-none cursor-pointer box-border truncate ${
            error
              ? 'border-[#F78B83] focus:border-[#C53030] focus:ring-2 focus:ring-[#F78B83]/30 bg-red-50/10'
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

        <div className="absolute right-[14px] top-1/2 -translate-y-1/2 text-[#6B7A70] pointer-events-none flex items-center justify-center w-5 h-5 z-10">
          <ChevronDown size={18} aria-hidden="true" />
        </div>
      </div>

      {error ? (
        <p id={`${selectId}-error`} className="text-xs text-[#C53030] font-medium mt-1.5 flex items-start gap-1 break-words">
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p id={`${selectId}-helper`} className="text-xs text-[#6B7A70] mt-1.5 break-words">
          {helperText}
        </p>
      ) : null}
    </div>
  )
})

export default Select
