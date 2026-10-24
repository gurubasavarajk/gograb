import React from 'react'
import { Link } from 'react-router-dom'
import {
  ShieldCheck,
  Truck,
  RefreshCw,
  Store,
  MapPin,
  Heart,
  ExternalLink,
} from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import Logo from '@/components/common/Logo'
import { BotanicalFlourish, BotanicalCrest } from '@/components/common/BotanicalDecoration'

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[#E2DCCB] bg-[#FAF8F2] text-[#1F2A24] relative overflow-hidden select-none font-sans">
      <BotanicalFlourish position="top-right" opacity={0.25} />
      <BotanicalFlourish position="bottom-left" opacity={0.2} />

      {/* ── Feature Highlights Strip ── */}
      <div className="border-b border-[#E2DCCB] bg-[#E8E0CC]/30 py-8 relative z-10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center sm:text-left">

            <div className="flex items-center justify-center sm:justify-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#254336]/10 border border-[#254336]/20 text-[#254336] flex items-center justify-center shrink-0 shadow-xs">
                <Store size={22} />
              </div>
              <div>
                <p className="text-xs font-bold text-[#1F2A24] uppercase tracking-wider">Local Sellers</p>
                <p className="text-[11px] text-[#6B7A70]">Support neighborhood small enterprises</p>
              </div>
            </div>

            <div className="flex items-center justify-center sm:justify-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#6B8F71]/15 border border-[#6B8F71]/30 text-[#2D5233] flex items-center justify-center shrink-0 shadow-xs">
                <ShieldCheck size={22} />
              </div>
              <div>
                <p className="text-xs font-bold text-[#1F2A24] uppercase tracking-wider">Quality & Care</p>
                <p className="text-[11px] text-[#6B7A70]">Handpicked and prepared by local artisans</p>
              </div>
            </div>

            <div className="flex items-center justify-center sm:justify-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#D9A467]/20 border border-[#D9A467]/35 text-[#9E652A] flex items-center justify-center shrink-0 shadow-xs">
                <RefreshCw size={22} />
              </div>
              <div>
                <p className="text-xs font-bold text-[#1F2A24] uppercase tracking-wider">Easy Ordering</p>
                <p className="text-[11px] text-[#6B7A70]">Quick checkout with Cashfree protection</p>
              </div>
            </div>

            <div className="flex items-center justify-center sm:justify-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#F78B83]/20 border border-[#F78B83]/35 text-[#C53030] flex items-center justify-center shrink-0 shadow-xs">
                <Truck size={22} />
              </div>
              <div>
                <p className="text-xs font-bold text-[#1F2A24] uppercase tracking-wider">Flexible Delivery</p>
                <p className="text-[11px] text-[#6B7A70]">Same-day pickup or doorstep courier</p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ── 4 Main Link Columns ── */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">

          {/* Col 1: Brand & About */}
          <div className="md:col-span-2 space-y-4">
            <Logo variant="horizontal" size="md" asLink={true} to={ROUTES.CUSTOMER_HOME} alt="Go Grab" />
            <p className="text-xs sm:text-sm text-[#6B7A70] leading-relaxed max-w-sm">
              Go Grab is India’s local-first online marketplace connecting neighborhood craftspeople, Kiranas, regional boutiques, and artisans with customers nationwide.
            </p>
            <div className="pt-2">
              <p className="font-serif font-bold text-sm text-[#254336] italic">
                “Start Local. Shop Across India.”
              </p>
            </div>
          </div>

          {/* Col 2: Marketplace Discovery */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#1F2A24] mb-4">
              Marketplace
            </h4>
            <ul className="space-y-2 text-xs text-[#6B7A70]">
              <li><Link to="/customer" className="hover:text-[#254336] transition-colors">Customer Home</Link></li>
              <li><Link to="/customer?category=All" className="hover:text-[#254336] transition-colors">Browse Products</Link></li>
              <li><Link to={ROUTES.LOCAL_SHOPS} className="hover:text-[#254336] transition-colors">Nearby Local Stores</Link></li>
              <li><Link to={ROUTES.CART} className="hover:text-[#254336] transition-colors">Shopping Cart</Link></li>
              <li><Link to={ROUTES.WISHLIST} className="hover:text-[#254336] transition-colors">My Wishlist</Link></li>
            </ul>
          </div>

          {/* Col 3: Sell on Go Grab */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#1F2A24] mb-4">
              For Sellers
            </h4>
            <ul className="space-y-2 text-xs text-[#6B7A70]">
              <li>
                <Link to={ROUTES.VENDOR_SIGNUP} className="font-bold text-[#254336] hover:underline flex items-center gap-1">
                  <span>Register Your Store</span>
                  <ExternalLink size={12} />
                </Link>
              </li>
              <li><Link to={ROUTES.VENDOR_LOGIN} className="hover:text-[#254336] transition-colors">Seller Console Login</Link></li>
              <li><Link to={ROUTES.VENDOR_ONBOARDING} className="hover:text-[#254336] transition-colors">Store Onboarding</Link></li>
              <li><Link to="/?select=true" className="hover:text-[#254336] transition-colors">Switch to Vendor View</Link></li>
            </ul>
          </div>

          {/* Col 4: Consumer Trust */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#1F2A24] mb-4">
              Trust & Support
            </h4>
            <ul className="space-y-2 text-xs text-[#6B7A70]">
              <li><Link to={ROUTES.ORDER_HISTORY} className="hover:text-[#254336] transition-colors">Track Orders</Link></li>
              <li><Link to="/customer#about" className="hover:text-[#254336] transition-colors">About Us</Link></li>
              <li><span className="text-[#6B7A70]">Cashfree Sandbox Protected</span></li>
              <li><span className="text-[#6B7A70]">UPI, Cards & Net Banking</span></li>
            </ul>
          </div>

        </div>

        {/* ── Bottom Bar ── */}
        <div className="mt-12 pt-6 border-t border-[#E2DCCB] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B7A70]">
          <p>© 2026 Go Grab. All rights reserved.</p>
          <div className="flex items-center gap-1 text-[11px] font-medium text-[#6B7A70]">
            <span>Crafted for Local Enterprises</span>
            <span className="text-[#F78B83]">♥</span>
            <span>Across India</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
