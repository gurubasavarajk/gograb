import React, { useEffect } from 'react'
import { X } from 'lucide-react'

export function Modal({
  isOpen = false,
  onClose,
  title,
  subtitle,
  children,
  size = 'md', // 'sm' | 'md' | 'lg' | 'xl'
  className = '',
}) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  if (!isOpen) return null

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  }[size] || 'max-w-lg'

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#1F2A24]/50 backdrop-blur-xs transition-opacity animate-fade-in cursor-pointer"
        aria-hidden="true"
      />

      {/* Modal Surface */}
      <div
        className={`relative w-full ${sizeClasses} bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl shadow-lift p-6 sm:p-8 z-10 transition-all transform animate-slide-up ${className}`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E2DCCB]/60">
          <div>
            {title && (
              <h2 className="text-xl sm:text-2xl font-bold font-serif text-[#1F2A24]">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-xs sm:text-sm text-[#6B7A70] mt-1">
                {subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full bg-[#E8E0CC]/60 text-[#254336] hover:bg-[#E8E0CC] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="pt-5">{children}</div>
      </div>
    </div>
  )
}

export function Drawer({
  isOpen = false,
  onClose,
  title,
  subtitle,
  children,
  position = 'right', // 'right' | 'bottom'
  className = '',
}) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  if (!isOpen) return null

  const isBottom = position === 'bottom'

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex overflow-hidden"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#1F2A24]/50 backdrop-blur-xs transition-opacity cursor-pointer"
        aria-hidden="true"
      />

      <div
        className={`relative z-10 bg-[#FAF8F2] border-[#E2DCCB] shadow-lift flex flex-col ${
          isBottom
            ? 'mt-auto w-full max-h-[85vh] rounded-t-3xl border-t p-6 animate-slide-up'
            : 'ml-auto w-full max-w-md h-full border-l p-6 animate-slide-left'
        } ${className}`}
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#E2DCCB]/60">
          <div>
            {title && (
              <h3 className="text-lg font-bold font-serif text-[#1F2A24]">{title}</h3>
            )}
            {subtitle && (
              <p className="text-xs text-[#6B7A70]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="w-8 h-8 rounded-full bg-[#E8E0CC]/60 text-[#254336] hover:bg-[#E8E0CC] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4">{children}</div>
      </div>
    </div>
  )
}

export default Modal
