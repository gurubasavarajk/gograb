import { Link } from 'react-router-dom'
import {
  ShieldCheck, Truck, RefreshCw, CreditCard, Lock,
  Store, HelpCircle, FileText, Phone, Mail, MapPin
} from 'lucide-react'
import { ROUTES } from '@/constants/routes'

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 dark:border-white/10 bg-slate-900 text-slate-300">
      {/* ── Feature Highlights Bar ── */}
      <div className="border-b border-slate-800 bg-slate-950/60 py-6">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <Truck size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-white uppercase tracking-wider">Fast Delivery</p>
                <p className="text-[11px] text-slate-400">Directly from verified vendors</p>
              </div>
            </div>

            <div className="flex items-center justify-center sm:justify-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <ShieldCheck size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-white uppercase tracking-wider">Secure Payments</p>
                <p className="text-[11px] text-slate-400">Cashfree PG 256-bit encryption</p>
              </div>
            </div>

            <div className="flex items-center justify-center sm:justify-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <RefreshCw size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-white uppercase tracking-wider">Easy Returns</p>
                <p className="text-[11px] text-slate-400">7-day replacement guarantee</p>
              </div>
            </div>

            <div className="flex items-center justify-center sm:justify-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <Store size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-white uppercase tracking-wider">Verified Sellers</p>
                <p className="text-[11px] text-slate-400">100% authentic multi-vendor</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── 4 Main Link Columns ── */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">

          {/* Col 1: About */}
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4">About GoGrab</h3>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to={ROUTES.CUSTOMER_HOME} className="hover:text-emerald-400 transition-colors">About Us</Link></li>
              <li><Link to={ROUTES.CUSTOMER_HOME} className="hover:text-emerald-400 transition-colors">Careers</Link></li>
              <li><Link to={ROUTES.CUSTOMER_HOME} className="hover:text-emerald-400 transition-colors">Press & Media</Link></li>
              <li><Link to={ROUTES.CUSTOMER_HOME} className="hover:text-emerald-400 transition-colors">Corporate Information</Link></li>
              <li><Link to={ROUTES.CUSTOMER_HOME} className="hover:text-emerald-400 transition-colors">GoGrab Stories</Link></li>
            </ul>
          </div>

          {/* Col 2: Help & Support */}
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Help & Support</h3>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to={ROUTES.ORDER_HISTORY} className="hover:text-emerald-400 transition-colors">Track Order</Link></li>
              <li><Link to={ROUTES.CUSTOMER_HOME} className="hover:text-emerald-400 transition-colors">Shipping & Delivery</Link></li>
              <li><Link to={ROUTES.CUSTOMER_HOME} className="hover:text-emerald-400 transition-colors">Cancellation & Returns</Link></li>
              <li><Link to={ROUTES.CUSTOMER_HOME} className="hover:text-emerald-400 transition-colors">FAQ & Contact Us</Link></li>
              <li><Link to={ROUTES.CUSTOMER_HOME} className="hover:text-emerald-400 transition-colors">Report Infringement</Link></li>
            </ul>
          </div>

          {/* Col 3: Consumer Policies */}
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Consumer Policies</h3>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to={ROUTES.CUSTOMER_HOME} className="hover:text-emerald-400 transition-colors">Terms of Use</Link></li>
              <li><Link to={ROUTES.CUSTOMER_HOME} className="hover:text-emerald-400 transition-colors">Security & Privacy</Link></li>
              <li><Link to={ROUTES.CUSTOMER_HOME} className="hover:text-emerald-400 transition-colors">Grievance Redressal</Link></li>
              <li><Link to={ROUTES.CUSTOMER_HOME} className="hover:text-emerald-400 transition-colors">EPR Compliance</Link></li>
              <li><Link to={ROUTES.CUSTOMER_HOME} className="hover:text-emerald-400 transition-colors">Sitemap</Link></li>
            </ul>
          </div>

          {/* Col 4: Sell on Platform */}
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Sell on GoGrab</h3>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to={ROUTES.VENDOR_SIGNUP} className="hover:text-emerald-400 transition-colors text-emerald-400 font-semibold">Register as a Seller</Link></li>
              <li><Link to={ROUTES.VENDOR_LOGIN} className="hover:text-emerald-400 transition-colors">Seller Console Login</Link></li>
              <li><Link to={ROUTES.CUSTOMER_HOME} className="hover:text-emerald-400 transition-colors">Seller Learning Hub</Link></li>
              <li><Link to={ROUTES.CUSTOMER_HOME} className="hover:text-emerald-400 transition-colors">Fee Schedule & Payouts</Link></li>
              <li><Link to={ROUTES.CUSTOMER_HOME} className="hover:text-emerald-400 transition-colors">Advertising on GoGrab</Link></li>
            </ul>
          </div>

        </div>

        {/* ── Payment Methods & Trust Badges ── */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <span className="text-xs font-semibold text-slate-400">Supported Payment Methods:</span>
            <div className="flex flex-wrap items-center gap-2">
              {['UPI / QR', 'Visa / Mastercard', 'RuPay', 'Net Banking', 'Cashfree PG', 'Cash on Delivery'].map((method) => (
                <span
                  key={method}
                  className="px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 text-[11px] font-semibold text-slate-300"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <Lock size={12} className="text-emerald-500" /> 100% Safe & Secure
            </span>
            <span>·</span>
            <span>© 2026 GoGrab Marketplace Inc. All rights reserved.</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
