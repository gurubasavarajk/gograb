import React, { forwardRef } from 'react'

export const IconButton = forwardRef(function IconButton(
  {
    icon: Icon,
    label,
    variant = 'cream', // 'cream' | 'forest' | 'ghost' | 'outline'
    size = 'md', // 'sm' | 'md' | 'lg'
    className = '',
    disabled = false,
    badge,
    ...props
  },
  ref
) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  }[size] || 'w-10 h-10'

  const iconSizes = {
    sm: 16,
    md: 18,
    lg: 22,
  }[size] || 18

  const variantClasses = {
    cream: 'bg-[#E8E0CC] text-[#254336] hover:bg-[#D9CEB2] hover:scale-105 active:scale-95 shadow-xs',
    forest: 'bg-[#254336] text-white hover:bg-[#1D362B] hover:scale-105 active:scale-95 shadow-sm',
    ghost: 'bg-transparent text-[#6B7A70] hover:text-[#1F2A24] hover:bg-[#254336]/5',
    outline: 'bg-transparent text-[#254336] border border-[#E2DCCB] hover:border-[#254336] hover:bg-[#254336]/5',
  }[variant] || variantClasses.cream

  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      disabled={disabled}
      className={`relative inline-flex items-center justify-center rounded-full transition-all duration-200 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#6B8F71] focus-visible:ring-offset-2 disabled:opacity-40 disabled:pointer-events-none ${sizeClasses} ${variantClasses} ${className}`}
      {...props}
    >
      {Icon && <Icon size={iconSizes} aria-hidden="true" />}
      {badge !== undefined && badge !== null && (
        <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#F78B83] text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
          {badge}
        </span>
      )}
    </button>
  )
})

export default IconButton
