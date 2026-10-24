import React, { forwardRef } from 'react'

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
    <div className={`w-full flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label
          htmlFor={textareaId}
          className="text-xs font-semibold tracking-wide text-[#1F2A24] flex items-center justify-between"
        >
          <span>
            {label}
            {required && <span className="text-[#F78B83] ml-1">*</span>}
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
        className={`w-full p-3.5 bg-[#FAF8F2] text-[#1F2A24] placeholder-[#6B7A70]/60 border rounded-xl text-sm transition-all duration-200 outline-none resize-y ${
          error
            ? 'border-[#F78B83] focus:border-[#F78B83] focus:ring-2 focus:ring-[#F78B83]/30'
            : 'border-[#E2DCCB] hover:border-[#6B8F71]/60 focus:border-[#254336] focus:ring-2 focus:ring-[#6B8F71]/30 focus:bg-white'
        } ${className}`}
        {...props}
      />

      {error ? (
        <p className="text-xs text-[#C53030] font-medium">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-[#6B7A70]">{helperText}</p>
      ) : null}
    </div>
  )
})

export default Textarea
