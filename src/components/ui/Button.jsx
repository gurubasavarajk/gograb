import React, { forwardRef } from 'react'
import { Loader2 } from 'lucide-react'

export const Button = forwardRef(function Button(
  {
    children,
    variant = 'primary', // 'primary' | 'secondary' | 'cream' | 'ghost' | 'danger'
    size = 'md', // 'sm' | 'md' | 'lg'
    loading = false,
    disabled = false,
    leftIcon: LeftIcon,
    rightIcon: RightIcon,
    className = '',
    type = 'button',
    ...props
  },
  ref
) {
  const baseClasses =
    'inline-flex items-center justify-center gap-2 font-medium font-sans rounded-xl whitespace-nowrap transition-all duration-200 select-none cursor-pointer focus-visible:ring-2 focus-visible:ring-[#6B8F71] focus-visible:ring-offset-2 active:scale-[0.98] disabled:opacity-55 disabled:cursor-not-allowed disabled:pointer-events-none'

  const sizeClasses = {
    sm: 'text-xs px-3 py-1.5 h-8',
    md: 'text-sm px-4 py-2.5 min-h-[44px] h-11',
    lg: 'text-base px-6 py-3 min-h-[48px] h-12 font-semibold',
  }[size] || 'text-sm px-4 py-2.5 min-h-[44px] h-11'

  const variantClasses = {
    primary:
      'bg-[#254336] text-white hover:bg-[#1D362B] hover:-translate-y-0.5 shadow-sm hover:shadow-[0_4px_14px_rgba(37,67,54,0.25)] border border-transparent',
    secondary:
      'bg-transparent text-[#254336] border border-[#254336] hover:bg-[#254336]/5 hover:-translate-y-0.5',
    cream:
      'bg-[#E8E0CC] text-[#254336] hover:bg-[#D9CEB2] hover:-translate-y-0.5 border border-transparent font-semibold',
    ghost:
      'bg-transparent text-[#6B7A70] hover:text-[#1F2A24] hover:bg-[#254336]/5',
    danger:
      'bg-[#F78B83] text-white hover:bg-[#E05D53] border border-transparent',
  }[variant] || variantClasses.primary

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`${baseClasses} ${sizeClasses} ${variantClasses} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-[18px] h-[18px] animate-spin shrink-0" aria-hidden="true" />
      ) : LeftIcon ? (
        <LeftIcon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
      ) : null}
      <span className="truncate">{children}</span>
      {!loading && RightIcon && (
        <RightIcon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
      )}
    </button>
  )
})

export default Button
