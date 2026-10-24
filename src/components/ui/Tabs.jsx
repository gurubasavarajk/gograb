import React from 'react'

/**
 * Tabs with count badges and smooth active styling
 */
export function Tabs({
  tabs = [], // [{ id: 'all', label: 'All', count?: number }]
  activeTab,
  onChange,
  variant = 'pill', // 'pill' | 'underline'
  className = '',
}) {
  return (
    <div
      role="tablist"
      className={`flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange?.(tab.id)}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 whitespace-nowrap cursor-pointer select-none focus-visible:ring-2 focus-visible:ring-[#6B8F71] focus-visible:outline-none ${
              isActive
                ? 'bg-[#254336] text-white shadow-xs'
                : 'bg-[#FAF8F2] text-[#6B7A70] hover:text-[#1F2A24] hover:bg-[#E8E0CC]/50 border border-[#E2DCCB]'
            }`}
          >
            <span>{tab.label}</span>
            {tab.count !== undefined && tab.count !== null && (
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  isActive ? 'bg-white/25 text-white' : 'bg-[#E8E0CC] text-[#254336]'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export default Tabs
