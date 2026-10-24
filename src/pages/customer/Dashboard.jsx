import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Package, Heart, Star, MapPin, HelpCircle, LogOut,
  Edit3, ArrowRight, ShoppingBag, Store, ShieldCheck, ChevronRight
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { ROUTES } from '@/constants/routes'
import { useWishlist } from '@/hooks/useWishlist'
import { formatPrice } from '@/utils/format'
import { Avatar, StatusBadge, EmptyState, ProductCard } from '@/components/ui'
import { Skeleton } from '@/components/common/Skeleton'
import toast from 'react-hot-toast'

export default function CustomerDashboard() {
  const { user, profile, signOut } = useAuth()
  const { items: wishlistItems, itemCount: wishlistCount } = useWishlist()
  const navigate = useNavigate()

  const [orders, setOrders] = useState([])
  const [loadingOrders, setLoadingOrders] = useState(true)
  const [editProfileOpen, setEditProfileOpen] = useState(false)
  const [editName, setEditName] = useState(profile?.full_name || '')
  const [editPhone, setEditPhone] = useState(profile?.phone || '')
  const [savingProfile, setSavingProfile] = useState(false)

  useEffect(() => {
    if (user) {
      fetchRecentOrders()
    }
  }, [user])

  const fetchRecentOrders = async () => {
    setLoadingOrders(true)
    try {
      if (!import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('mock-gograb')) {
        setOrders([])
        setLoadingOrders(false)
        return
      }

      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          items:order_items(
            id, quantity, unit_price, total_price,
            product:products(id, name, image_url, images)
          )
        `)
        .eq('customer_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5)

      if (!error && Array.isArray(data)) {
        setOrders(data)
      } else {
        setOrders([])
      }
    } catch {
      setOrders([])
    } finally {
      setLoadingOrders(false)
    }
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSavingProfile(true)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: editName.trim(),
          phone: editPhone.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)

      if (error) {
        toast.error('Failed to update profile')
      } else {
        toast.success('Profile updated successfully!')
        setEditProfileOpen(false)
      }
    } catch {
      toast.error('Failed to save profile')
    } finally {
      setSavingProfile(false)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    navigate(ROUTES.HOME)
  }

  const menuItems = [
    { label: 'My Orders', to: ROUTES.ORDER_HISTORY, icon: Package, count: orders.length },
    { label: 'Wishlist', to: ROUTES.WISHLIST, icon: Heart, count: wishlistCount },
    { label: 'Reviews and Ratings', to: '#reviews', icon: Star },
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
          <span className="font-bold text-[#1F2A24]">Customer Profile</span>
        </nav>

        {/* ── 2-Column Profile Grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* ── Left Menu: Avatar, Name, Email, Edit Profile, Nav Links, Logout (Col 4) ── */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-5">

              {/* User Header */}
              <div className="flex items-center gap-4 pb-4 border-b border-[#E2DCCB]">
                <Avatar name={profile?.full_name || user?.email} size="lg" />
                <div className="space-y-0.5 truncate">
                  <h2 className="font-serif text-lg font-bold text-[#1F2A24] truncate">
                    {profile?.full_name || 'Customer'}
                  </h2>
                  <p className="text-xs text-[#6B7A70] truncate">{user?.email}</p>
                  <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E8E0CC] text-[#254336]">
                    Go Grab Customer
                  </span>
                </div>
              </div>

              {/* Edit Profile Button */}
              <button
                type="button"
                onClick={() => setEditProfileOpen((prev) => !prev)}
                className="w-full py-2.5 px-4 rounded-xl border border-[#254336] text-[#254336] hover:bg-[#254336] hover:text-white transition-all text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
              >
                <Edit3 size={14} />
                <span>{editProfileOpen ? 'Close Edit Form' : 'Edit Profile'}</span>
              </button>

              {/* Inline Edit Profile Form */}
              {editProfileOpen && (
                <form onSubmit={handleSaveProfile} className="p-4 rounded-2xl bg-white border border-[#E2DCCB] space-y-3 text-xs animate-slide-down">
                  <div>
                    <label className="font-bold text-[#1F2A24] block mb-1">Full Name</label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-[#FAF8F2] text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#1F2A24] block mb-1">Contact Phone</label>
                    <input
                      type="tel"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-[#FAF8F2] text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="w-full py-2 rounded-xl bg-[#254336] text-white text-xs font-bold hover:bg-[#1D362B] transition-colors cursor-pointer"
                  >
                    {savingProfile ? 'Saving...' : 'Save Changes'}
                  </button>
                </form>
              )}

              {/* Menu Links */}
              <nav aria-label="Profile navigation" className="space-y-1 pt-1">
                {menuItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <Link
                      key={item.label}
                      to={item.to}
                      className="flex items-center justify-between p-3 rounded-2xl hover:bg-[#E8E0CC]/50 text-xs font-bold text-[#1F2A24] transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Icon size={16} className="text-[#6B8F71]" />
                        <span>{item.label}</span>
                      </div>
                      {item.count !== undefined && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#E8E0CC] text-[#254336]">
                          {item.count}
                        </span>
                      )}
                    </Link>
                  )
                })}

                {/* Logout */}
                <div className="pt-2 border-t border-[#E2DCCB]">
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-3 p-3 rounded-2xl text-xs font-bold text-[#C53030] hover:bg-[#F78B83]/15 transition-colors cursor-pointer"
                  >
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </nav>

            </div>
          </aside>

          {/* ── Right Main Area: Recent Orders cards with status pills + Wishlist row (Col 8) ── */}
          <main className="lg:col-span-8 space-y-8">

            {/* 1. Recent Orders Section */}
            <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 sm:p-8 shadow-soft space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-[#E2DCCB]">
                <div>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#1F2A24]">
                    Recent Orders
                  </h3>
                  <p className="text-xs text-[#6B7A70] mt-0.5">Track and view your recent purchases</p>
                </div>
                <Link
                  to={ROUTES.ORDER_HISTORY}
                  className="text-xs font-bold text-[#254336] hover:underline flex items-center gap-1"
                >
                  <span>View All Orders</span>
                  <ArrowRight size={13} />
                </Link>
              </div>

              {loadingOrders ? (
                <div className="space-y-3">
                  <Skeleton className="h-20 w-full rounded-2xl" />
                  <Skeleton className="h-20 w-full rounded-2xl" />
                </div>
              ) : orders.length === 0 ? (
                <EmptyState
                  icon={Package}
                  title="No orders yet"
                  description="When you order from local stores, your order details and live milestone tracking will appear right here."
                  actionLabel="Start Shopping"
                  actionLink={ROUTES.CUSTOMER_HOME}
                />
              ) : (
                <div className="space-y-3">
                  {orders.map((ord) => {
                    const ordNum = ord.order_number || ord.id?.slice(0, 8)
                    const itemCount = Array.isArray(ord.items) ? ord.items.length : 1
                    const statusStr = ord.status || 'pending'

                    return (
                      <div
                        key={ord.id}
                        className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E2DCCB] shadow-2xs hover:shadow-soft transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2.5">
                            <span className="font-bold text-sm text-[#1F2A24]">#{ordNum}</span>
                            <StatusBadge status={statusStr} size="sm" />
                          </div>
                          <p className="text-[11px] text-[#6B7A70]">
                            {new Date(ord.created_at || Date.now()).toLocaleDateString('en-IN', {
                              day: 'numeric', month: 'short', year: 'numeric'
                            })} • {itemCount} {itemCount === 1 ? 'item' : 'items'}
                          </p>
                          <p className="font-serif font-bold text-sm text-[#254336] pt-0.5">
                            {formatPrice(ord.total_amount || 0)}
                          </p>
                        </div>

                        <Link
                          to={`/orders/${ord.id}`}
                          className="self-start sm:self-auto px-4 py-2 rounded-xl bg-[#254336] text-white text-xs font-bold hover:bg-[#1D362B] transition-colors flex items-center gap-1.5 shadow-xs"
                        >
                          <span>Track Order</span>
                          <ArrowRight size={13} />
                        </Link>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* 2. Wishlist Row Section */}
            <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 sm:p-8 shadow-soft space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-[#E2DCCB]">
                <div>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#1F2A24]">
                    Saved in Wishlist
                  </h3>
                  <p className="text-xs text-[#6B7A70] mt-0.5">Items you bookmarked for later</p>
                </div>
                <Link
                  to={ROUTES.WISHLIST}
                  className="text-xs font-bold text-[#254336] hover:underline flex items-center gap-1"
                >
                  <span>View All ({wishlistCount})</span>
                  <ArrowRight size={13} />
                </Link>
              </div>

              {wishlistItems.length === 0 ? (
                <EmptyState
                  icon={Heart}
                  title="Your wishlist is empty"
                  description="Tap the heart icon on any product to save items you love for future purchases."
                  actionLabel="Discover Local Products"
                  actionLink={ROUTES.CUSTOMER_HOME}
                />
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {wishlistItems.slice(0, 3).map((item) => (
                    <ProductCard key={item.id} product={item} />
                  ))}
                </div>
              )}
            </div>

          </main>

        </div>

      </div>
    </div>
  )
}
