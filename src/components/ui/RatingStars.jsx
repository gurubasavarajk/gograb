import React from 'react'
import { Star } from 'lucide-react'

export function RatingStars({
  rating = 0,
  count = 0,
  size = 14,
  showCount = true,
  className = '',
}) {
  const numericRating = Number(rating) || 0
  const numericCount = Number(count) || 0

  if (numericRating === 0 && numericCount === 0) {
    return (
      <span className={`text-[11px] text-[#6B7A70] italic ${className}`}>
        New seller / No reviews yet
      </span>
    )
  }

  return (
    <div className={`inline-flex items-center gap-1.5 select-none ${className}`}>
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((starIndex) => {
          const isFilled = numericRating >= starIndex
          const isHalf = !isFilled && numericRating >= starIndex - 0.5

          return (
            <Star
              key={starIndex}
              size={size}
              className={
                isFilled
                  ? 'fill-[#D9A467] text-[#D9A467]'
                  : isHalf
                  ? 'fill-[#D9A467]/50 text-[#D9A467]'
                  : 'fill-transparent text-[#E2DCCB]'
              }
              aria-hidden="true"
            />
          )
        })}
      </div>

      <span className="text-xs font-bold text-[#1F2A24]">
        {numericRating.toFixed(1)}
      </span>

      {showCount && numericCount > 0 && (
        <span className="text-xs text-[#6B7A70]">
          ({numericCount})
        </span>
      )}
    </div>
  )
}

export default RatingStars
