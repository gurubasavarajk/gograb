import { Link } from 'react-router-dom'
import { Heart, ShoppingBag, Trash2, ArrowLeft, User, Package, MapPin, ChevronRight, HelpCircle } from 'lucide-react'
import { useWishlist } from '@/hooks/useWishlist'
import { useCart } from '@/hooks/useCart'
import { formatPrice } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import { EmptyState } from '@/components/ui'
import ImagePlaceholder from '@/components/common/ImagePlaceholder'
import toast from 'react-hot-toast'

export default function Wishlist() {
  const { items, removeFromWishlist } = useWishlist()
  const { addToCart } = useCart()

  const handleMoveToCart = async (product) => {
    if (!product) return
    await addToCart(product.id, 1)
    await removeFromWishlist(product.id)
    toast.success(`"${product.name}" moved to cart!`)
  }

  const wishlistItems = items || []

  const menuItems = [
    { label: 'My Orders', to: ROUTES.ORDER_HISTORY, icon: Package },
    { label: 'Wishlist', to: ROUTES.WISHLIST, icon: Heart, active: true },
    { label: 'Addresses', to: ROUTES.SAVED_ADDRESSES, icon: MapPin },
    { label: 'Help and Support', to: '/customer#about', icon: HelpCircle },
  ]

  return (
    <div className="min-h-screen pb-16 bg-[#F4F1E8] text-[#1F2A24] font-sans selection:bg-[#6B8F71]/30">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 space-y-8">

        {/* ── Breadcrumb ── */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#6B7A70]">
          <Link to={ROUTES.CUSTOMER_HOME} className="hover:text-[#254336] transition-colors">Home</Link>
          <ChevronRight size={12} />
          <Link to={ROUTES.CUSTOMER_DASHBOARD} className="hover:text-[#254336] transition-colors">Profile</Link>
          <ChevronRight size={12} />
          <span className="font-bold text-[#1F2A24]">Wishlist</span>
        </nav>

        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2DCCB]">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
              My Wishlist ({wishlistItems.length})
            </h1>
            <p className="text-xs text-[#6B7A70] mt-0.5">
              Your shortlisted artisanal products saved for future purchases
            </p>
          </div>

          <Link
            to={ROUTES.CUSTOMER_HOME}
            className="text-xs font-semibold text-[#254336] hover:text-[#6B8F71] transition-colors flex items-center gap-1.5"
          >
            <ArrowLeft size={14} />
            <span>Continue Shopping</span>
          </Link>
        </div>

        {/* ── Grid Layout ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Account Navigation Sidebar (Col 3) */}
          <aside className="lg:col-span-3">
            <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-4 space-y-1 shadow-soft">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7A70] px-3 py-2">Account Navigation</p>
              <Link
                to={ROUTES.CUSTOMER_DASHBOARD}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-2xl text-xs font-semibold text-[#1F2A24] hover:bg-[#E8E0CC]/50"
              >
                <User size={15} className="text-[#6B8F71]" />
                <span>My Profile</span>
              </Link>
              {menuItems.map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-2xl text-xs font-bold transition-colors ${
                      item.active
                        ? 'bg-[#E8E0CC] text-[#254336]'
                        : 'text-[#1F2A24] hover:bg-[#E8E0CC]/50'
                    }`}
                  >
                    <Icon size={15} className={item.active ? 'text-[#254336]' : 'text-[#6B8F71]'} />
                    <span>{item.label}</span>
                  </Link>
                )
              })}
            </div>
          </aside>

          {/* Main Wishlist Content (Col 9) */}
          <main className="lg:col-span-9">
            {wishlistItems.length === 0 ? (
              <EmptyState
                icon={Heart}
                title="Your wishlist is empty"
                description="Shortlist items you love by tapping the heart icon on any product card while browsing."
                actionLabel="Explore Local Catalog"
                actionLink={ROUTES.CUSTOMER_HOME}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {wishlistItems.map((item) => {
                  const product = item.product || item
                  const rawImg = Array.isArray(product.images) && product.images.length > 0
                    ? product.images[0]
                    : product.image_url

                  return (
                    <div
                      key={item.id}
                      className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl overflow-hidden shadow-soft hover:shadow-lift transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative pt-[100%] bg-[#F4F1E8]">
                          {rawImg ? (
                            <img src={rawImg} alt={product.name} className="absolute inset-0 w-full h-full object-cover" />
                          ) : (
                            <div className="absolute inset-0 w-full h-full flex items-center justify-center">
                              <ImagePlaceholder
                                theme="cream"
                                aspect="auto"
                                label={product.name}
                                className="w-full h-full border-0 rounded-none"
                              />
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => removeFromWishlist(product.id)}
                            className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-[#FAF8F2]/90 backdrop-blur-xs text-[#C53030] hover:bg-white flex items-center justify-center transition-all shadow-xs cursor-pointer"
                            title="Remove from wishlist"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        <div className="p-4 space-y-1">
                          <p className="text-[11px] font-semibold text-[#6B8F71] line-clamp-1">
                            {product.vendor?.business_name || 'Verified Local Merchant'}
                          </p>
                          <Link
                            to={`/products/${product.id}`}
                            className="text-sm font-semibold font-serif text-[#1F2A24] hover:text-[#254336] line-clamp-2 leading-snug"
                          >
                            {product.name}
                          </Link>
                          <p className="font-serif font-bold text-base text-[#254336] pt-1">
                            {formatPrice(product.price)}
                          </p>
                        </div>
                      </div>

                      <div className="p-4 pt-0">
                        <button
                          type="button"
                          onClick={() => handleMoveToCart(product)}
                          className="w-full py-2.5 px-3 rounded-xl bg-[#254336] hover:bg-[#1D362B] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
                        >
                          <ShoppingBag size={14} />
                          <span>Move to Cart</span>
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </main>

        </div>

      </div>
    </div>
  )
}
