import React from 'react'
import { Link } from 'react-router-dom'
import {
  Flower2,
  Palette,
  Shirt,
  Cookie,
  Home,
  ShoppingBag,
  Sparkles,
  Smartphone,
  BookOpen,
  ArrowRight,
} from 'lucide-react'

const ICON_MAP = {
  'Flowers & Gifts': Flower2,
  Handicrafts: Palette,
  Fashion: Shirt,
  'Food & Sweets': Cookie,
  'Home & Decor': Home,
  Groceries: ShoppingBag,
  'Beauty & Care': Sparkles,
  Electronics: Smartphone,
  'Books & Stationery': BookOpen,
}

export function CategoryCard({ category, to, className = '' }) {
  const name = category.name || category
  const Icon = ICON_MAP[name] || ShoppingBag
  const targetUrl = to || `/customer?category=${encodeURIComponent(name)}`

  return (
    <Link
      to={targetUrl}
      className={`group flex flex-col items-center justify-between p-4 sm:p-5 bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl shadow-soft hover:shadow-lift hover:border-[#6B8F71]/60 transition-all duration-300 text-center select-none ${className}`}
    >
      {/* Illustrated Icon Tile */}
      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#E8E0CC]/50 group-hover:bg-[#E8E0CC] border border-[#E2DCCB] flex items-center justify-center transition-all duration-300 group-hover:scale-105 shadow-xs">
        <Icon
          size={32}
          className="text-[#254336] transition-transform duration-300 group-hover:rotate-3"
          aria-hidden="true"
        />
      </div>

      <div className="mt-3.5 space-y-1">
        <h4 className="text-sm sm:text-base font-semibold font-serif text-[#1F2A24] group-hover:text-[#254336] transition-colors leading-snug">
          {name}
        </h4>
        {category.tagline && (
          <p className="text-[11px] text-[#6B7A70] line-clamp-1 max-w-[140px]">
            {category.tagline}
          </p>
        )}
      </div>

      <div className="mt-3 flex items-center gap-1 text-[11px] font-semibold text-[#6B8F71] group-hover:text-[#254336] transition-colors">
        <span>Browse</span>
        <ArrowRight size={12} className="transition-transform group-hover:translate-x-1" />
      </div>
    </Link>
  )
}

export default CategoryCard
