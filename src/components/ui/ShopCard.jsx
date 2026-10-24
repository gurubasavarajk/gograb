import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Store, CheckCircle2, ArrowRight } from 'lucide-react'
import RatingStars from '@/components/ui/RatingStars'

export function ShopCard({ vendor, className = '' }) {
  const [imageError, setImageError] = useState(false)
  const [bannerError, setBannerError] = useState(false)

  if (!vendor) return null

  const vendorSlug = vendor.slug || vendor.vendor_id || vendor.id
  const name = vendor.business_name || 'Neighborhood Store'
  const city = vendor.city || vendor.state || 'Local Community'
  const isVerified = vendor.is_verified ?? true

  return (
    <div
      className={`group bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl overflow-hidden shadow-soft hover:shadow-lift transition-all duration-300 flex flex-col justify-between ${className}`}
    >
      <div>
        {/* Banner with botanical fallback */}
        <div className="relative h-24 sm:h-28 bg-[#254336] overflow-hidden">
          {vendor.banner_url && !bannerError ? (
            <img
              src={vendor.banner_url}
              alt={`${name} banner`}
              onError={() => setBannerError(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-radial from-[#315746] to-[#254336] flex items-center justify-center">
              <svg width="60" height="60" viewBox="0 0 60 60" fill="none" className="opacity-20 text-white">
                <circle cx="30" cy="30" r="28" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
                <path d="M30 15V45M15 30H45" stroke="currentColor" strokeWidth="1" />
              </svg>
            </div>
          )}

          {/* Floating Avatar Logo */}
          <div className="absolute -bottom-5 left-4">
            <div className="w-12 h-12 rounded-full border-2 border-white bg-[#FAF8F2] shadow-sm flex items-center justify-center overflow-hidden">
              {vendor.logo_url && !imageError ? (
                <img
                  src={vendor.logo_url}
                  alt={name}
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Store size={22} className="text-[#254336]" />
              )}
            </div>
          </div>
        </div>

        {/* Shop Info */}
        <div className="pt-7 p-4 space-y-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h3 className="font-serif font-bold text-base sm:text-lg text-[#1F2A24] group-hover:text-[#254336] transition-colors line-clamp-1">
              {name}
            </h3>
            {isVerified && (
              <CheckCircle2 size={16} className="text-[#6B8F71] shrink-0" title="Verified Seller" />
            )}
          </div>

          <div className="flex items-center gap-1.5 text-xs text-[#6B7A70]">
            <MapPin size={13} className="shrink-0 text-[#6B8F71]" />
            <span className="line-clamp-1">{city}</span>
            {vendor.delivery_radius_km && (
              <span className="text-[10px] bg-[#E8E0CC]/60 text-[#254336] px-1.5 py-0.5 rounded-full font-semibold ml-1">
                {vendor.delivery_radius_km} km delivery
              </span>
            )}
          </div>

          {/* Rating */}
          <div className="pt-1">
            <RatingStars
              rating={vendor.rating || 0}
              count={vendor.review_count || 0}
              size={12}
            />
          </div>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="p-4 pt-0">
        <Link
          to={`/shop/${vendorSlug}`}
          className="w-full h-9 rounded-xl bg-transparent border border-[#254336] text-[#254336] hover:bg-[#254336] hover:text-white transition-all text-xs font-semibold flex items-center justify-center gap-1.5"
        >
          <span>Visit Store</span>
          <ArrowRight size={13} />
        </Link>
      </div>
    </div>
  )
}

export default ShopCard
