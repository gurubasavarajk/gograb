import React, { useState } from 'react'
import { User } from 'lucide-react'

export function Avatar({
  src,
  name = '',
  size = 'md', // 'sm' | 'md' | 'lg' | 'xl'
  color = 'forest', // 'forest' | 'sage' | 'cream'
  className = '',
}) {
  const [imageError, setImageError] = useState(false)

  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-base font-bold',
    xl: 'w-20 h-20 text-xl font-bold',
  }[size] || 'w-10 h-10 text-sm'

  const iconSizes = {
    sm: 14,
    md: 18,
    lg: 26,
    xl: 36,
  }[size] || 18

  const colorThemes = {
    forest: 'bg-[#254336] text-white border-[#1B3127]',
    sage: 'bg-[#6B8F71] text-white border-[#537459]',
    cream: 'bg-[#E8E0CC] text-[#254336] border-[#D9CDB2]',
  }[color] || 'bg-[#254336] text-white'

  const getInitials = (str) => {
    if (!str) return ''
    const parts = str.trim().split(/\s+/)
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase()
    }
    return str.substring(0, 2).toUpperCase()
  }

  const initials = getInitials(name)

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full border overflow-hidden select-none shrink-0 ${sizeClasses} ${colorThemes} ${className}`}
      title={name}
    >
      {src && !imageError ? (
        <img
          src={src}
          alt={name || 'Avatar'}
          onError={() => setImageError(true)}
          className="w-full h-full object-cover"
        />
      ) : initials ? (
        <span className="font-serif font-bold tracking-wider">{initials}</span>
      ) : (
        <User size={iconSizes} aria-hidden="true" />
      )}
    </div>
  )
}

export default Avatar
