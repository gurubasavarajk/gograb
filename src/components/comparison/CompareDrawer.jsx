import { X, Check, ArrowRight, Trash2, Scale, ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCompare } from '@/context/CompareContext'
import { formatPrice } from '@/utils/format'

export default function CompareDrawer() {
  const { compareList, removeFromCompare, clearCompare, isOpen, setIsOpen } = useCompare()

  if (!isOpen && compareList.length === 0) return null

  // Minimized floating bubble
  if (!isOpen && compareList.length > 0) {
    return (
      <div className="fixed bottom-6 right-6 z-40 animate-bounce">
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-4 py-3 rounded-full bg-emerald-600 text-white font-bold text-xs shadow-xl hover:bg-emerald-700 transition-all cursor-pointer"
        >
          <Scale size={16} />
          <span>Compare Products ({compareList.length}/3)</span>
        </button>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-fade-in">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-white/5">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
              <Scale size={20} />
            </span>
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">Product Comparison</h3>
              <p className="text-xs text-slate-500">Compare up to 3 local marketplace items side by side</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {compareList.length > 0 && (
              <button
                onClick={clearCompare}
                className="text-xs font-semibold text-rose-500 hover:text-rose-600 cursor-pointer"
              >
                Clear All
              </button>
            )}
            <button
              onClick={() => setIsOpen(false)}
              className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Comparison Content */}
        <div className="overflow-x-auto p-6 flex-1">
          {compareList.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <Scale size={40} className="mx-auto text-slate-300" />
              <p className="font-bold text-slate-700 dark:text-slate-300">No products added for comparison</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Click the "Compare" button on any product card or detail page to inspect specifications side by side.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-4 min-w-[640px]">
              {/* Feature Labels Column */}
              <div className="space-y-4 pt-44 font-semibold text-xs text-slate-400 border-r border-slate-100 dark:border-white/5 pr-4">
                <div className="h-10 flex items-center">Price</div>
                <div className="h-8 flex items-center">Category</div>
                <div className="h-8 flex items-center">Rating</div>
                <div className="h-8 flex items-center">Stock Status</div>
                <div className="h-8 flex items-center">Seller / Vendor ID</div>
                <div className="h-10 flex items-center">Actions</div>
              </div>

              {/* Product Columns (up to 3) */}
              {compareList.map((product) => (
                <div key={product.id} className="space-y-4 text-xs">
                  {/* Card top */}
                  <div className="h-44 flex flex-col justify-between border-b border-slate-100 dark:border-white/5 pb-4">
                    <div className="relative">
                      <div className="w-full h-24 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden flex items-center justify-center">
                        {product.images?.[0] ? (
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-[10px] text-slate-400">No Image</span>
                        )}
                      </div>
                      <button
                        onClick={() => removeFromCompare(product.id)}
                        className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-xs hover:bg-rose-600 transition-colors cursor-pointer"
                        title="Remove from comparison"
                      >
                        <X size={12} />
                      </button>
                    </div>
                    <p className="font-bold text-slate-900 dark:text-white line-clamp-2 mt-2">
                      {product.name}
                    </p>
                  </div>

                  {/* Price */}
                  <div className="h-10 flex items-center">
                    <span className="font-black text-sm text-emerald-600 dark:text-emerald-400">
                      {formatPrice(product.price)}
                    </span>
                    {product.original_price && product.original_price > product.price && (
                      <span className="text-[11px] text-slate-400 line-through ml-2">
                        {formatPrice(product.original_price)}
                      </span>
                    )}
                  </div>

                  {/* Category */}
                  <div className="h-8 flex items-center text-slate-700 dark:text-slate-300">
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-white/5 font-medium">
                      {product.category || 'General'}
                    </span>
                  </div>

                  {/* Rating */}
                  <div className="h-8 flex items-center font-bold text-amber-500">
                    ★ {product.rating || '4.5'} ({product.review_count || '0'})
                  </div>

                  {/* Stock Status */}
                  <div className="h-8 flex items-center">
                    {product.stock > 0 ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600 font-bold">
                        <Check size={13} /> In Stock ({product.stock})
                      </span>
                    ) : (
                      <span className="text-rose-500 font-bold">Out of Stock</span>
                    )}
                  </div>

                  {/* Vendor */}
                  <div className="h-8 flex items-center text-slate-600 dark:text-slate-400">
                    {product.vendor?.business_name || 'Verified Local Shop'}
                  </div>

                  {/* Action */}
                  <div className="h-10 flex items-center">
                    <Link
                      to={`/products/${product.id}`}
                      onClick={() => setIsOpen(false)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-xs transition-colors"
                    >
                      <span>View Detail</span>
                      <ExternalLink size={12} />
                    </Link>
                  </div>
                </div>
              ))}

              {/* Empty placeholder column if < 3 */}
              {Array.from({ length: 3 - compareList.length }).map((_, i) => (
                <div
                  key={`empty-${i}`}
                  className="rounded-2xl border-2 border-dashed border-slate-200 dark:border-white/10 p-6 flex flex-col items-center justify-center text-center space-y-2 text-slate-400 text-xs"
                >
                  <Scale size={24} className="opacity-40" />
                  <p>Add another item to compare</p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
