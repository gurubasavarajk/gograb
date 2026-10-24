import React from 'react'
import { Check, Clock } from 'lucide-react'

export function Timeline({
  events = [], // [{ label: 'Order Placed', time?: string, completed: boolean, current?: boolean, description?: string }]
  orientation = 'horizontal', // 'horizontal' | 'vertical'
  className = '',
}) {
  if (orientation === 'vertical') {
    return (
      <div className={`space-y-6 relative pl-6 select-none ${className}`}>
        <div className="absolute top-2 bottom-2 left-2.5 w-0.5 bg-[#E2DCCB]" />
        {events.map((evt, idx) => (
          <div key={idx} className="relative flex items-start gap-3">
            <div
              className={`absolute -left-6 top-1 w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                evt.completed
                  ? 'bg-[#254336] text-white shadow-xs'
                  : evt.current
                  ? 'bg-[#6B8F71] text-white ring-4 ring-[#6B8F71]/20'
                  : 'bg-[#FAF8F2] border-2 border-[#E2DCCB] text-transparent'
              }`}
            >
              {evt.completed && <Check size={12} className="stroke-[3]" />}
            </div>
            <div className="flex-1 space-y-0.5">
              <div className="flex items-center justify-between">
                <span className={`text-sm font-semibold ${evt.current ? 'text-[#254336]' : 'text-[#1F2A24]'}`}>
                  {evt.label}
                </span>
                {evt.time && <span className="text-xs text-[#6B7A70]">{evt.time}</span>}
              </div>
              {evt.description && (
                <p className="text-xs text-[#6B7A70]">{evt.description}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    )
  }

  // Horizontal Layout
  return (
    <div className={`w-full py-4 select-none ${className}`}>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 relative">
        {events.map((evt, idx) => {
          const isDone = evt.completed
          const isCurrent = evt.current

          return (
            <div
              key={idx}
              className={`p-3 sm:p-4 rounded-xl border flex flex-col justify-between transition-all ${
                isCurrent
                  ? 'bg-[#FAF8F2] border-[#254336] shadow-xs ring-1 ring-[#254336]'
                  : isDone
                  ? 'bg-[#FAF8F2] border-[#E2DCCB]'
                  : 'bg-[#F4F1E8]/50 border-dashed border-[#E2DCCB] opacity-65'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-[#6B7A70] uppercase">
                  Step 0{idx + 1}
                </span>
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    isDone
                      ? 'bg-[#254336] text-white'
                      : isCurrent
                      ? 'bg-[#6B8F71] text-white animate-pulse'
                      : 'bg-[#E2DCCB] text-[#6B7A70]'
                  }`}
                >
                  {isDone ? <Check size={13} className="stroke-[2.5]" /> : <Clock size={13} />}
                </div>
              </div>

              <div>
                <h4 className={`text-xs sm:text-sm font-bold ${isCurrent ? 'text-[#254336]' : 'text-[#1F2A24]'}`}>
                  {evt.label}
                </h4>
                {evt.time && (
                  <p className="text-[11px] text-[#6B7A70] mt-0.5">{evt.time}</p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Timeline
