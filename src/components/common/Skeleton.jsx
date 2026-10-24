import React from 'react'

export function Skeleton({ className = '' }) {
  return (
    <div
      className={`animate-pulse bg-[#E2DCCB]/65 rounded-xl ${className}`}
      aria-hidden="true"
    />
  )
}

export default Skeleton

export function ProductCardSkeleton() {
  return (
    <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-3 sm:p-4 flex flex-col h-full shadow-soft">
      <Skeleton className="w-full aspect-square rounded-xl mb-3" />
      <Skeleton className="h-3.5 w-1/3 rounded-md mb-2" />
      <Skeleton className="h-4 w-4/5 rounded-md mb-2" />
      <Skeleton className="h-3 w-1/2 rounded-md mb-3" />
      <div className="mt-auto pt-2 flex items-center justify-between border-t border-[#E2DCCB]/60">
        <Skeleton className="h-5 w-20 rounded-md" />
        <Skeleton className="w-9 h-9 rounded-xl" />
      </div>
    </div>
  )
}

export function ProductGridSkeleton({ count = 8, cols = 4 }) {
  const colClasses = {
    2: 'grid-cols-2',
    3: 'grid-cols-2 sm:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4',
  }[cols] || 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4'

  return (
    <div className={`grid ${colClasses} gap-4`}>
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  )
}

export function ProductDetailSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left Gallery */}
      <div className="lg:col-span-6 space-y-3">
        <Skeleton className="w-full aspect-square rounded-2xl" />
        <div className="flex gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="w-16 h-16 rounded-xl" />
          ))}
        </div>
      </div>

      {/* Right Details */}
      <div className="lg:col-span-6 space-y-4">
        <Skeleton className="h-4 w-32 rounded-full" />
        <Skeleton className="h-8 w-4/5 rounded-xl" />
        <Skeleton className="h-4 w-40 rounded-md" />
        <Skeleton className="h-10 w-48 rounded-xl" />
        <div className="space-y-2 pt-4">
          <Skeleton className="h-4 w-full rounded-md" />
          <Skeleton className="h-4 w-5/6 rounded-md" />
          <Skeleton className="h-4 w-3/4 rounded-md" />
        </div>
        <div className="pt-6 flex gap-3">
          <Skeleton className="h-12 w-32 rounded-xl" />
          <Skeleton className="h-12 flex-1 rounded-xl" />
        </div>
      </div>
    </div>
  )
}

export function TableRowSkeleton({ cols = 5 }) {
  return (
    <tr className="border-b border-[#E2DCCB]/40">
      {Array.from({ length: cols }).map((_, c) => (
        <td key={c} className="p-3">
          <Skeleton className="h-4 w-full rounded-md" />
        </td>
      ))}
    </tr>
  )
}

export function TableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <div className="w-full bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl overflow-hidden p-4 space-y-3 shadow-soft">
      <div className="flex items-center justify-between pb-3 border-b border-[#E2DCCB]">
        <Skeleton className="h-5 w-40 rounded-md" />
        <Skeleton className="h-8 w-28 rounded-xl" />
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex items-center justify-between gap-4 py-2 border-b border-[#E2DCCB]/40 last:border-0">
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} className="h-4 flex-1 rounded-md" />
          ))}
        </div>
      ))}
    </div>
  )
}
