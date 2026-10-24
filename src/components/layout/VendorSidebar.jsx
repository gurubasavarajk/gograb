import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Store,
  Package,
  Boxes,
  ShoppingBag,
  BarChart3,
  MessageSquare,
  Star,
  ShieldCheck,
  Settings,
  LogOut,
  Sparkles,
  MapPin,
} from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import { useAuth } from '@/context/AuthContext'

export default function VendorSidebar() {
  const location = useLocation()
  const { profile, signOut } = useAuth()

  const navItems = [
    { label: 'Dashboard', path: ROUTES.VENDOR_DASHBOARD, icon: LayoutDashboard },
    { label: 'Storefront', path: ROUTES.VENDOR_STOREFRONT, icon: Store },
    { label: 'Products', path: ROUTES.VENDOR_PRODUCTS, icon: Package },
    { label: 'Inventory', path: ROUTES.VENDOR_INVENTORY, icon: Boxes },
    { label: 'Orders', path: ROUTES.VENDOR_ORDERS, icon: ShoppingBag },
    { label: 'Analytics', path: ROUTES.VENDOR_ANALYTICS, icon: BarChart3 },
    { label: 'Inquiries', path: ROUTES.VENDOR_INQUIRIES, icon: MessageSquare },
    { label: 'Verifications', path: ROUTES.ADMIN_VERIFICATIONS, icon: ShieldCheck },
  ]

  return (
    <aside className="w-60 bg-[#F5F6F2] border-r border-[#E2E5DF] min-h-screen flex flex-col justify-between p-4 hidden md:flex flex-shrink-0">
      <div>
        {/* Brand Logo matching vendor-design.png */}
        <Link to={ROUTES.VENDOR_DASHBOARD} className="flex items-center gap-2.5 px-3 py-2 mb-6">
          <div className="w-8 h-8 rounded-xl bg-[#254336] text-white flex items-center justify-center shadow-sm">
            <MapPin className="w-4 h-4 text-[#D9A67C]" />
          </div>
          <div>
            <span className="font-serif font-bold text-lg text-[#18241E] leading-tight block">
              GoGrab
            </span>
            <span className="text-[10px] tracking-wider uppercase text-[#5E6E65] font-semibold block">
              Vendor Portal
            </span>
          </div>
        </Link>

        {/* Navigation Links with pill highlight */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-full text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-[#DDE5DE] text-[#254336] shadow-xs'
                    : 'text-[#5E6E65] hover:bg-white hover:text-[#18241E]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#254336]' : 'text-[#5E6E65]'}`} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Bottom Tagline & Logout */}
      <div className="pt-6 border-t border-[#E2E5DF] space-y-3">
        <div className="bg-white p-3 rounded-2xl border border-[#E2E5DF] text-center space-y-1 shadow-xs">
          <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-[#254336]">
            <Sparkles className="w-3.5 h-3.5 text-[#D9A67C]" />
            Grow Your Business
          </div>
          <p className="text-[10px] text-[#5E6E65] leading-tight">
            Local, Sustainable, Together.
          </p>
        </div>

        <button
          onClick={signOut}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-full text-xs font-semibold text-[#5E6E65] hover:bg-white hover:text-red-600 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  )
}
