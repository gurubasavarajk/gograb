import React, { forwardRef } from 'react'

/**
 * Standard Go Grab Textarea
 *
 * Requirements:
 * - Consistent 16px padding (p-4), top-aligned text.
 * - Min height 100px (min-h-[100px]), resize-y handle that does not obscure text.
 * - Standard label 8px above (mb-2), 14px medium weight.
 * - Error/helper text 6px below (mt-1.5), text-xs, break-words.
 */
export const Textarea = forwardRef(function Textarea(
  {
    label,
    error,
    helperText,
    id,
    name,
    required = false,
    rows = 3,
    className = '',
    containerClassName = '',
    ...props
  },
  ref
) {
  const textareaId = id || name || `textarea-${Math.random().toString(36).substring(2, 9)}`

  return (
    <div className={`w-full flex flex-col ${containerClassName}`}>
      {label && (
        <label
          htmlFor={textareaId}
          className="text-sm font-medium text-[#1F2A24] mb-2 flex items-center justify-between select-none"
        >
          <span>
            {label}
            {required && <span className="text-[#C53030] ml-1" aria-hidden="true">*</span>}
          </span>
        </label>
      )}

      <textarea
        ref={ref}
        id={textareaId}
        name={name}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${textareaId}-error` : helperText ? `${textareaId}-helper` : undefined}
        className={`w-full min-h-[100px] p-4 bg-[#FAF8F2] text-[#1F2A24] placeholder:text-[#6B7A70]/70 border rounded-xl text-sm transition-all duration-200 outline-none resize-y box-border leading-relaxed ${
          error
            ? 'border-[#F78B83] focus:border-[#C53030] focus:ring-2 focus:ring-[#F78B83]/30 bg-red-50/10'
            : 'border-[#E2DCCB] hover:border-[#6B8F71]/60 focus:border-[#254336] focus:ring-2 focus:ring-[#6B8F71]/30 focus:bg-white'
        } ${className}`}
        {...props}
      />

      {error ? (
        <p id={`${textareaId}-error`} className="text-xs text-[#C53030] font-medium mt-1.5 flex items-start gap-1 break-words">
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p id={`${textareaId}-helper`} className="text-xs text-[#6B7A70] mt-1.5 break-words">
          {helperText}
        </p>
      ) : null}
    </div>
  )
})

export default Textarea
