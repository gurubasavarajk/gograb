import React, { forwardRef, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

/**
 * Standard Go Grab InputField
 *
 * Requirements:
 * - Position relative wrapper, box-sizing: border-box, full width.
 * - Fixed height: 44px minimum (h-11), consistent horizontal padding 16px.
 * - Leading icon: 14px from left, 20px size, pointer-events: none.
 *   When present, input gets left padding of 44px (pl-[44px]) so text NEVER touches icon.
 * - Trailing icon/button: 8px from right, vertically centered, min 36px tap area.
 *   When present, input gets right padding of 44px (pr-[44px]) or 80px for dual trailing controls.
 * - Labels: standard above the field, 8px gap (mb-2), 14px (text-sm), medium weight (#1F2A24).
 * - Placeholder: muted color, single line, truncate ellipsis, never wrapping under icons.
 * - Error/Helper text: below field with 6px gap (mt-1.5), 12-13px, wraps cleanly.
 * - Input group prefix: separate cell, same height, clean rounded borders.
 */
export const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    type = 'text',
    id,
    name,
    required = false,
    leftIcon: LeftIcon,
    rightIcon: RightIcon,
    prefix,
    className = '',
    containerClassName = '',
    ...props
  },
  ref
) {
  const [showPassword, setShowPassword] = useState(false)
  const inputId = id || name || `input-${Math.random().toString(36).substring(2, 9)}`
  const isPassword = type === 'password'
  const computedType = isPassword ? (showPassword ? 'text' : 'password') : type

  const hasTwoTrailing = isPassword && Boolean(RightIcon)
  const hasOneTrailing = isPassword || Boolean(RightIcon)

  return (
    <div className={`w-full flex flex-col ${containerClassName}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-[#1F2A24] mb-2 flex items-center justify-between select-none"
        >
          <span>
            {label}
            {required && <span className="text-[#C53030] ml-1" aria-hidden="true">*</span>}
          </span>
        </label>
      )}

      <div className="relative flex items-stretch w-full">
        {prefix && (
          <div className="h-11 px-3.5 bg-[#EDE8DC] border border-r-0 border-[#E2DCCB] rounded-l-xl text-sm font-semibold text-[#1F2A24] inline-flex items-center justify-center shrink-0 select-none">
            {prefix}
          </div>
        )}

        <div className="relative flex-1 flex items-center min-w-0">
          {LeftIcon && (
            <div className="absolute left-[14px] top-1/2 -translate-y-1/2 text-[#6B7A70] pointer-events-none flex items-center justify-center w-5 h-5 z-10">
              <LeftIcon size={20} />
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            name={name}
            type={computedType}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
            className={`w-full min-h-[44px] h-11 bg-[#FAF8F2] text-[#1F2A24] placeholder:text-[#6B7A70]/70 placeholder:truncate border text-sm transition-all duration-200 outline-none box-border ${
              prefix ? 'rounded-r-xl rounded-l-none' : 'rounded-xl'
            } ${LeftIcon ? 'pl-11' : 'pl-4'} ${
              hasTwoTrailing ? 'pr-24' : hasOneTrailing ? 'pr-11' : 'pr-4'
            } ${
              error
                ? 'border-[#F78B83] focus:border-[#C53030] focus:ring-2 focus:ring-[#F78B83]/30 bg-red-50/10'
                : 'border-[#E2DCCB] hover:border-[#6B8F71]/60 focus:border-[#254336] focus:ring-2 focus:ring-[#6B8F71]/30 focus:bg-white'
            } ${className}`}
            {...props}
          />

          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className={`absolute top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-[#6B7A70] hover:text-[#1F2A24] rounded-lg transition-colors z-10 cursor-pointer ${
                RightIcon ? 'right-10' : 'right-2'
              }`}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}

          {RightIcon && (
            <div className="absolute right-[14px] top-1/2 -translate-y-1/2 text-[#6B7A70] pointer-events-none flex items-center justify-center w-5 h-5 z-10">
              <RightIcon size={20} />
            </div>
          )}
        </div>
      </div>

      {error ? (
        <p id={`${inputId}-error`} className="text-xs text-[#C53030] font-medium mt-1.5 flex items-start gap-1 break-words">
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p id={`${inputId}-helper`} className="text-xs text-[#6B7A70] mt-1.5 break-words">
          {helperText}
        </p>
      ) : null}
    </div>
  )
})

export default Input
