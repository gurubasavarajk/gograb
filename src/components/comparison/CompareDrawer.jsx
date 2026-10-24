import { X, Scale, Trash2, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCompare } from '@/context/CompareContext'
import { formatPrice } from '@/utils/format'
import { StatusBadge } from '@/components/ui'
import ImagePlaceholder from '@/components/common/ImagePlaceholder'

export default function CompareDrawer() {
  const { compareList, removeFromCompare, clearCompare, isOpen, setIsOpen } = useCompare()

  if (!isOpen && compareList.length === 0) return null

  // Minimized floating bubble
  if (!isOpen && compareList.length > 0) {
    return (
      <div className="fixed bottom-20 md:bottom-6 right-6 z-40">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-4 py-3 rounded-full bg-[#254336] text-white font-bold text-xs shadow-lift hover:bg-[#1D362B] transition-all cursor-pointer border border-[#6B8F71]"
        >
          <Scale size={16} />
          <span>Compare Products ({compareList.length}/3)</span>
        </button>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-lift animate-slide-up">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#E2DCCB]">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-[#E8E0CC] text-[#254336]">
              <Scale size={20} />
            </span>
            <div>
              <h3 className="font-serif text-lg font-bold text-[#1F2A24]">Product Comparison</h3>
              <p className="text-xs text-[#6B7A70]">Compare up to 3 local items side by side</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {compareList.length > 0 && (
              <button
                type="button"
                onClick={clearCompare}
                className="text-xs font-semibold text-[#C53030] hover:underline cursor-pointer"
              >
                Clear All
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-8 h-8 rounded-full bg-[#E8E0CC]/50 text-[#1F2A24] flex items-center justify-center hover:bg-[#E8E0CC] transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Comparison Content */}
        <div className="overflow-x-auto p-6 flex-1">
          {compareList.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <Scale size={40} className="mx-auto text-[#6B7A70]/50" />
              <p className="font-serif font-bold text-[#1F2A24]">No products added for comparison</p>
              <p className="text-xs text-[#6B7A70] max-w-sm mx-auto">
                Click the "Compare" icon on any product card or details page to compare features.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-4 min-w-[640px]">
              {/* Feature Labels Column */}
              <div className="space-y-4 pt-44 font-bold text-xs text-[#6B7A70] border-r border-[#E2DCCB] pr-4">
                <div className="h-10 flex items-center">Price</div>
                <div className="h-8 flex items-center">Category</div>
                <div className="h-8 flex items-center">Stock Status</div>
                <div className="h-8 flex items-center">Seller / Shop</div>
                <div className="h-10 flex items-center">Action</div>
              </div>

              {/* Product Columns (up to 3) */}
              {compareList.map((product) => {
                const rawImg = Array.isArray(product.images) && product.images.length > 0
                  ? product.images[0]
                  : product.image_url

                return (
                  <div key={product.id} className="space-y-4 text-xs">
                    {/* Top Tile */}
                    <div className="h-44 flex flex-col justify-between border-b border-[#E2DCCB] pb-4">
                      <div className="relative">
                        <div className="w-full h-24 rounded-xl bg-[#F4F1E8] border border-[#E2DCCB] overflow-hidden flex items-center justify-center">
                          {rawImg ? (
                            <img
                              src={rawImg}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ImagePlaceholder theme="cream" aspect="auto" label={product.name} className="w-full h-full border-0 rounded-none" />
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCompare(product.id)}
                          className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#C53030] text-white flex items-center justify-center shadow-xs cursor-pointer"
                          title="Remove from comparison"
                        >
                          <X size={12} />
                        </button>
                      </div>

                      <Link
                        to={`/products/${product.id}`}
                        onClick={() => setIsOpen(false)}
                        className="font-serif font-bold text-xs text-[#1F2A24] hover:text-[#254336] line-clamp-2 mt-2 leading-tight"
                      >
                        {product.name}
                      </Link>
                    </div>

                    {/* Feature Rows */}
                    <div className="h-10 flex items-center font-serif font-bold text-sm text-[#254336]">
                      {formatPrice(product.price)}
                    </div>
                    <div className="h-8 flex items-center text-[#6B7A70]">
                      {product.category || 'General'}
                    </div>
                    <div className="h-8 flex items-center">
                      <StatusBadge
                        status={product.stock <= 0 ? 'out-of-stock' : product.stock <= 5 ? 'low-stock' : 'in-stock'}
                        size="sm"
                      />
                    </div>
                    <div className="h-8 flex items-center text-[#1F2A24] font-medium truncate">
                      {product.vendor?.business_name || 'Local Seller'}
                    </div>
                    <div className="h-10 flex items-center">
                      <Link
                        to={`/products/${product.id}`}
                        onClick={() => setIsOpen(false)}
                        className="px-3 py-1.5 rounded-xl bg-[#254336] text-white text-[11px] font-bold hover:bg-[#1D362B] transition-colors"
                      >
                        View Product
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
