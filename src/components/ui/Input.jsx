import React, { forwardRef, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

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

  return (
    <div className={`w-full flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-semibold tracking-wide text-[#1F2A24] flex items-center justify-between"
        >
          <span>
            {label}
            {required && <span className="text-[#F78B83] ml-1">*</span>}
          </span>
        </label>
      )}

      <div className="relative flex items-center w-full">
        {LeftIcon && (
          <div className="absolute left-3.5 text-[#6B7A70] pointer-events-none flex items-center">
            <LeftIcon size={18} />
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
          className={`w-full h-11 bg-[#FAF8F2] text-[#1F2A24] placeholder-[#6B7A70]/60 border rounded-xl text-sm transition-all duration-200 outline-none ${
            LeftIcon ? 'pl-10' : 'pl-3.5'
          } ${isPassword || RightIcon ? 'pr-11' : 'pr-3.5'} ${
            error
              ? 'border-[#F78B83] focus:border-[#F78B83] focus:ring-2 focus:ring-[#F78B83]/30'
              : 'border-[#E2DCCB] hover:border-[#6B8F71]/60 focus:border-[#254336] focus:ring-2 focus:ring-[#6B8F71]/30 focus:bg-white'
          } ${className}`}
          {...props}
        />

        {isPassword ? (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-3 text-[#6B7A70] hover:text-[#1F2A24] p-1 rounded-md transition-colors"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        ) : RightIcon ? (
          <div className="absolute right-3.5 text-[#6B7A70] pointer-events-none flex items-center">
            <RightIcon size={18} />
          </div>
        ) : null}
      </div>

      {error ? (
        <p id={`${inputId}-error`} className="text-xs text-[#C53030] font-medium flex items-center gap-1">
          {error}
        </p>
      ) : helperText ? (
        <p id={`${inputId}-helper`} className="text-xs text-[#6B7A70]">
          {helperText}
        </p>
      ) : null}
    </div>
  )
})

export default Input
