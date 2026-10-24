import React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export function Pagination({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  className = '',
}) {
  if (totalPages <= 1) return null

  const getPages = () => {
    const pages = []
    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - 1 && i <= currentPage + 1)
      ) {
        pages.push(i)
      } else if (pages[pages.length - 1] !== '...') {
        pages.push('...')
      }
    }
    return pages
  }

  return (
    <nav
      aria-label="Pagination"
      className={`flex items-center justify-center gap-1.5 py-4 select-none ${className}`}
    >
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange?.(currentPage - 1)}
        aria-label="Previous page"
        className="w-9 h-9 rounded-xl border border-[#E2DCCB] bg-[#FAF8F2] text-[#1F2A24] flex items-center justify-center hover:bg-[#E8E0CC]/50 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <ChevronLeft size={16} />
      </button>

      {getPages().map((page, idx) => {
        if (page === '...') {
          return (
            <span key={`dots-${idx}`} className="w-9 h-9 flex items-center justify-center text-xs text-[#6B7A70]">
              ...
            </span>
          )
        }

        const isCurrent = page === currentPage
        return (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange?.(page)}
            aria-current={isCurrent ? 'page' : undefined}
            className={`w-9 h-9 rounded-xl font-sans text-xs font-bold transition-all cursor-pointer ${
              isCurrent
                ? 'bg-[#254336] text-white shadow-xs'
                : 'bg-[#FAF8F2] border border-[#E2DCCB] text-[#1F2A24] hover:bg-[#E8E0CC]/50'
            }`}
          >
            {page}
          </button>
        )
      })}

      <button
        type="button"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange?.(currentPage + 1)}
        aria-label="Next page"
        className="w-9 h-9 rounded-xl border border-[#E2DCCB] bg-[#FAF8F2] text-[#1F2A24] flex items-center justify-center hover:bg-[#E8E0CC]/50 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <ChevronRight size={16} />
      </button>
    </nav>
  )
}

export default Pagination
