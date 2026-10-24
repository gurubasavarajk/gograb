import React from 'react'
import { Link } from 'react-router-dom'
import { PackageOpen, ArrowRight } from 'lucide-react'
import { BotanicalFlourish } from '@/components/common/BotanicalDecoration'

export default function EmptyState({
  icon: Icon = PackageOpen,
  title = 'No items found',
  description = 'There are no records to display right now.',
  actionLabel,
  actionLink,
  onAction,
  secondaryLabel,
  secondaryLink,
  onSecondaryAction,
  className = '',
}) {
  return (
    <div
      className={`relative flex flex-col items-center justify-center text-center p-8 sm:p-14 my-6 bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl shadow-soft overflow-hidden ${className}`}
    >
      {/* Botanical Corner Flourishes */}
      <BotanicalFlourish position="top-right" opacity={0.3} />
      <BotanicalFlourish position="bottom-left" opacity={0.2} />

      {/* Illustrated Icon Tile */}
      <div className="relative w-18 h-18 sm:w-22 sm:h-22 rounded-2xl bg-[#E8E0CC]/50 border border-[#E2DCCB] flex items-center justify-center text-[#254336] mb-5 shadow-xs">
        <Icon className="w-9 h-9 sm:w-11 sm:h-11 stroke-[1.6]" />
      </div>

      <h3 className="text-xl sm:text-2xl font-bold font-serif text-[#1F2A24] tracking-tight mb-2 max-w-lg">
        {title}
      </h3>

      <p className="text-sm sm:text-base text-[#6B7A70] max-w-md mb-6 leading-relaxed font-sans">
        {description}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 relative z-10">
        {actionLabel && (actionLink ? (
          <Link
            to={actionLink}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#254336] hover:bg-[#1D362B] text-white font-semibold text-sm transition-all shadow-xs hover:shadow-sm"
          >
            <span>{actionLabel}</span>
            <ArrowRight size={15} />
          </Link>
        ) : (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#254336] hover:bg-[#1D362B] text-white font-semibold text-sm transition-all shadow-xs hover:shadow-sm cursor-pointer"
          >
            <span>{actionLabel}</span>
            <ArrowRight size={15} />
          </button>
        ))}

        {secondaryLabel && (secondaryLink ? (
          <Link
            to={secondaryLink}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#254336] text-[#254336] hover:bg-[#254336]/5 font-semibold text-sm transition-all"
          >
            <span>{secondaryLabel}</span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={onSecondaryAction}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#254336] text-[#254336] hover:bg-[#254336]/5 font-semibold text-sm transition-all cursor-pointer"
          >
            <span>{secondaryLabel}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
