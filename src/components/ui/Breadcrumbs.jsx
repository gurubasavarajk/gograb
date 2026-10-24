import React from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Home } from 'lucide-react'

export function Breadcrumbs({
  items = [], // [{ label: 'Shop', to?: string }]
  className = '',
}) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex items-center gap-1.5 text-xs text-[#6B7A70] overflow-x-auto no-scrollbar py-1 select-none whitespace-nowrap ${className}`}
    >
      <Link
        to="/customer"
        className="hover:text-[#254336] transition-colors flex items-center gap-1 font-medium"
      >
        <Home size={13} />
        <span>Home</span>
      </Link>

      {items.map((item, idx) => {
        const isLast = idx === items.length - 1
        return (
          <React.Fragment key={idx}>
            <ChevronRight size={12} className="text-[#6B7A70]/60 shrink-0" aria-hidden="true" />
            {isLast || !item.to ? (
              <span className="font-semibold text-[#1F2A24] truncate max-w-[200px]" aria-current="page">
                {item.label}
              </span>
            ) : (
              <Link to={item.to} className="hover:text-[#254336] transition-colors truncate max-w-[150px]">
                {item.label}
              </Link>
            )}
          </React.Fragment>
        )
      })}
    </nav>
  )
}

export default Breadcrumbs
