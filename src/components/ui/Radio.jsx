import React, { forwardRef } from 'react'

export const Radio = forwardRef(function Radio(
  {
    label,
    description,
    id,
    name,
    value,
    checked = false,
    onChange,
    disabled = false,
    className = '',
    ...props
  },
  ref
) {
  const radioId = id || `radio-${Math.random().toString(36).substring(2, 9)}`

  return (
    <label
      htmlFor={radioId}
      className={`inline-flex items-start gap-3 select-none cursor-pointer ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      } ${className}`}
    >
      <div className="relative flex items-center justify-center mt-0.5">
        <input
          ref={ref}
          type="radio"
          id={radioId}
          name={name}
          value={value}
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          className="sr-only peer"
          {...props}
        />
        <div className="w-5 h-5 rounded-full border border-[#E2DCCB] bg-[#FAF8F2] peer-checked:border-[#254336] peer-focus-visible:ring-2 peer-focus-visible:ring-[#6B8F71] transition-all duration-150 flex items-center justify-center">
          {checked && <div className="w-2.5 h-2.5 rounded-full bg-[#254336]" />}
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

export default Radio
