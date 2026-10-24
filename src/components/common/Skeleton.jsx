export function Skeleton({ className = '' }) {
  return (
    <div
      className={`animate-pulse bg-slate-200 dark:bg-slate-800 rounded ${className}`}
      aria-hidden="true"
    />
  )
}

export default Skeleton

export function ProductCardSkeleton() {
  return (
    <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-xl p-3 flex flex-col h-full shadow-sm">
      <Skeleton className="w-full aspect-square rounded-lg mb-3" />
      <Skeleton className="h-4 w-3/4 rounded mb-2" />
      <Skeleton className="h-3 w-1/2 rounded mb-2" />
      <div className="flex items-center gap-2 mb-3">
        <Skeleton className="h-4 w-12 rounded" />
        <Skeleton className="h-4 w-16 rounded" />
      </div>
      <div className="mt-auto pt-2">
        <Skeleton className="h-9 w-full rounded-lg" />
      </div>
    </div>
  )
}

export function ProductGridSkeleton({ count = 8, cols = 4 }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  )
}

export function ProductDetailSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8">
      {/* Left Gallery */}
      <div className="md:col-span-5 lg:col-span-5">
        <Skeleton className="w-full aspect-square rounded-2xl mb-4" />
        <div className="flex gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="w-16 h-16 rounded-lg" />
          ))}
        </div>
      </div>

      {/* Middle Specs */}
      <div className="md:col-span-7 lg:col-span-4 space-y-4">
        <Skeleton className="h-6 w-3/4 rounded" />
        <Skeleton className="h-4 w-1/3 rounded" />
        <div className="flex items-center gap-3">
          <Skeleton className="h-8 w-28 rounded" />
          <Skeleton className="h-5 w-20 rounded" />
        </div>
        <Skeleton className="h-24 w-full rounded-lg" />
        <div className="space-y-2 pt-4">
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-5/6 rounded" />
          <Skeleton className="h-4 w-2/3 rounded" />
        </div>
      </div>

      {/* Right Buy Box */}
      <div className="hidden lg:block lg:col-span-3">
        <div className="border border-slate-200 dark:border-white/10 rounded-2xl p-5 space-y-4 bg-white dark:bg-[#141724]">
          <Skeleton className="h-6 w-1/2 rounded" />
          <Skeleton className="h-10 w-full rounded-lg" />
          <Skeleton className="h-10 w-full rounded-lg" />
          <Skeleton className="h-4 w-3/4 rounded" />
        </div>
      </div>
    </div>
  )
}

export function TableRowSkeleton({ cols = 5 }) {
  return (
    <tr className="border-b border-slate-200 dark:border-white/10">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-4">
          <Skeleton className="h-4 w-full max-w-[120px] rounded" />
        </td>
      ))}
    </tr>
  )
}

export function TableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden p-4 space-y-3">
      <div className="flex gap-4 mb-4">
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} className="h-5 w-24 rounded" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-4 py-3 border-t border-slate-100 dark:border-white/5">
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} className="h-4 w-full rounded" />
          ))}
        </div>
      ))}
    </div>
  )
}

