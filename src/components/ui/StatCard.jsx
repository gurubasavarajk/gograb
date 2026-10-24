import React from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'

export function StatCard({
  icon: Icon,
  label,
  value,
  trend, // { value: number, label?: string, isPositive?: boolean }
  actionLabel,
  onAction,
  color = 'forest', // 'forest' | 'sage' | 'amber' | 'coral'
  className = '',
}) {
  const iconThemes = {
    forest: 'bg-[#254336]/10 text-[#254336] border-[#254336]/20',
    sage: 'bg-[#6B8F71]/15 text-[#2D5233] border-[#6B8F71]/30',
    amber: 'bg-[#D9A467]/20 text-[#9E652A] border-[#D9A467]/35',
    coral: 'bg-[#F78B83]/20 text-[#C53030] border-[#F78B83]/35',
  }[color] || 'bg-[#254336]/10 text-[#254336] border-[#254336]/20'

  return (
    <div
      className={`bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-4 sm:p-5 shadow-soft hover:shadow-lift transition-all duration-200 flex flex-col justify-between ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#6B7A70] tracking-wide uppercase">
            {label}
          </p>
          <h3 className="text-2xl sm:text-3xl font-bold font-serif text-[#1F2A24]">
            {value}
          </h3>
        </div>

        {Icon && (
          <div
            className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 shadow-xs ${iconThemes}`}
          >
            <Icon size={22} />
          </div>
        )}
      </div>

      {(trend || actionLabel) && (
        <div className="flex items-center justify-between pt-3 mt-3 border-t border-[#E2DCCB]/60 text-xs">
          {trend ? (
            <div
              className={`inline-flex items-center gap-1 font-semibold ${
                trend.isPositive !== false
                  ? 'text-[#254336]'
                  : 'text-[#C53030]'
              }`}
            >
              {trend.isPositive !== false ? (
                <TrendingUp size={14} />
              ) : (
                <TrendingDown size={14} />
              )}
              <span>
                {trend.value > 0 ? `+${trend.value}%` : `${trend.value}%`}
              </span>
              {trend.label && (
                <span className="text-[#6B7A70] font-normal ml-0.5">
                  {trend.label}
                </span>
              )}
            </div>
          ) : <span />}

          {actionLabel && (
            <button
              type="button"
              onClick={onAction}
              className="text-[#6B8F71] hover:text-[#254336] font-semibold hover:underline cursor-pointer"
            >
              {actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default StatCard
