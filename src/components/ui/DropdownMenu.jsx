import React, { useState, useRef, useEffect } from 'react'

export function DropdownMenu({
  trigger,
  children,
  align = 'right', // 'left' | 'right'
  className = '',
}) {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div ref={menuRef} className={`relative inline-block text-left ${className}`}>
      <div onClick={() => setIsOpen((prev) => !prev)} className="cursor-pointer">
        {trigger}
      </div>

      {isOpen && (
        <div
          role="menu"
          className={`absolute z-30 mt-2 w-56 rounded-2xl bg-[#FAF8F2] border border-[#E2DCCB] shadow-lift p-1.5 focus:outline-none animate-slide-up ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {typeof children === 'function' ? children({ close: () => setIsOpen(false) }) : children}
        </div>
      )}
    </div>
  )
}

export function DropdownItem({
  children,
  icon: Icon,
  onClick,
  danger = false,
  className = '',
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-left transition-colors cursor-pointer ${
        danger
          ? 'text-[#C53030] hover:bg-[#F78B83]/15'
          : 'text-[#1F2A24] hover:bg-[#E8E0CC]/50 hover:text-[#254336]'
      } ${className}`}
    >
      {Icon && <Icon size={15} className="shrink-0 text-current" />}
      <span>{children}</span>
    </button>
  )
}

export default DropdownMenu
