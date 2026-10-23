import { Link } from 'react-router-dom'
import { Sparkles, ShieldCheck, Truck, RefreshCw, Award, ArrowUpRight, Heart } from 'lucide-react'
import { ROUTES } from '@/constants/routes'

const EDITORIAL_DEPARTMENTS = [
  'Home & Living',
  'Fashion',
  'Electronics',
  'Beauty',
  'Food',
  'Books',
]

const ATELIER_HUBS = [
  { city: 'Jaipur', craft: 'Terracotta & Blue Pottery' },
  { city: 'Kanchipuram', craft: 'Pit-Loom Mulberry Silk' },
  { city: 'Thanjavur', craft: 'Bell Metal & Lost-Wax Casting' },
  { city: 'Srinagar', craft: 'Chinar Walnut Carving' },
  { city: 'Kutch', craft: 'Oak-Bark Tanned Leather & Indigo' },
  { city: 'Mysuru', craft: 'Carnatic Sandalwood Distillation' },
]

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#07080c] text-slate-400 mt-28 relative overflow-hidden">
      {/* Background ambient warmth */}
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* ── Top Colophon Masthead ──────────────────────────────────── */}
      <div className="border-b border-white/[0.06] py-12">
        <div className="container">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div>
              <span className="editorial-badge editorial-badge-gold mb-3">
                <Sparkles size={11} /> The Editorial Colophon
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl text-white font-normal tracking-wide">
                Bridging Regional Heritage & Modern Local Demand
              </h2>
              <p className="font-subserif italic text-lg text-slate-400 mt-1 max-w-2xl">
                Every acquisition directly sustains independent master artisans, generational guilds, and local workshops across India.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={ROUTES.VENDOR_SIGNUP}
                className="px-5 py-2.5 bg-gradient-to-r from-amber-400 to-amber-500 text-black font-mono text-xs uppercase tracking-widest font-semibold rounded-full hover:from-amber-300 hover:to-amber-400 transition-all shadow-lg shadow-amber-500/10 flex items-center gap-1.5"
              >
                Register Your Atelier <ArrowUpRight size={14} />
              </Link>
              <Link
                to={ROUTES.HOME}
                className="px-5 py-2.5 border border-white/10 hover:border-white/30 text-white font-mono text-xs uppercase tracking-widest rounded-full transition-all"
              >
                Explore Lookbook
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main Editorial Sections Grid ───────────────────────────── */}
      <div className="container py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">

          {/* Col 1: Publication Manifesto */}
          <div className="space-y-4">
            <Link to={ROUTES.HOME} className="inline-block group">
              <span className="font-editorial text-2xl font-bold tracking-[0.25em] text-white group-hover:text-amber-300 transition-colors">
                GOGRA<span className="italic font-normal text-amber-400">B</span>
              </span>
              <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-slate-500">
                The Regional Atelier Gazette
              </p>
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              GoGrab is an architectural multi-vendor commerce platform engineered for verified artisans. Built with zero secret leaks, Row Level Security, and demand intelligence.
            </p>
            <div className="pt-2">
              <div className="flex items-center gap-2 text-xs font-mono text-amber-300/80">
                <Award size={14} className="text-amber-400" />
                <span>GI Tagged & Silk Mark Verified Ateliers</span>
              </div>
            </div>
          </div>

          {/* Col 2: Curated Departments */}
          <div>
            <h4 className="font-mono text-xs uppercase tracking-widest text-white mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" /> Curated Departments
            </h4>
            <ul className="space-y-2.5 font-subserif text-base">
              {EDITORIAL_DEPARTMENTS.map((dept) => (
                <li key={dept}>
                  <Link
                    to={`/?category=${encodeURIComponent(dept)}`}
                    className="text-slate-400 hover:text-amber-300 transition-colors flex items-center justify-between group"
                  >
                    <span>{dept}</span>
                    <span className="text-[10px] font-mono text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity">
                      EXPLORE →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Regional Hubs */}
          <div>
            <h4 className="font-mono text-xs uppercase tracking-widest text-white mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" /> Regional Guilds
            </h4>
            <div className="space-y-2.5 text-xs font-mono">
              {ATELIER_HUBS.map(({ city, craft }) => (
                <div key={city} className="flex items-baseline justify-between border-b border-white/[0.04] pb-1.5">
                  <span className="text-slate-300 font-semibold">{city}</span>
                  <span className="text-slate-500 text-[11px] truncate max-w-[130px]">{craft}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Col 4: Atelier & Patron Portals */}
          <div>
            <h4 className="font-mono text-xs uppercase tracking-widest text-white mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" /> Account Portals
            </h4>
            <div className="space-y-2 text-xs font-mono">
              <Link to={ROUTES.CUSTOMER_LOGIN} className="block text-slate-400 hover:text-amber-300 transition-colors py-1">
                → Patron Sign In
              </Link>
              <Link to={ROUTES.CUSTOMER_SIGNUP} className="block text-slate-400 hover:text-amber-300 transition-colors py-1">
                → New Patron Membership
              </Link>
              <Link to={ROUTES.VENDOR_LOGIN} className="block text-slate-400 hover:text-amber-300 transition-colors py-1">
                → Atelier Console Login
              </Link>
              <Link to={ROUTES.VENDOR_SIGNUP} className="block text-slate-400 hover:text-amber-300 transition-colors py-1">
                → Register Artisan Workshop
              </Link>
              <Link to={ROUTES.ORDER_HISTORY} className="block text-slate-400 hover:text-amber-300 transition-colors py-1">
                → Track Acquisition
              </Link>
            </div>

            <div className="mt-6 p-3 rounded-lg bg-white/[0.02] border border-white/[0.06]">
              <p className="text-[11px] font-mono text-slate-400">
                Editorial Enquiries: <br />
                <span className="text-amber-300">curator@gograb.in</span>
              </p>
            </div>
          </div>
        </div>

        {/* ── Trust Pillars Ribbon ─────────────────────────────────── */}
        <div className="mt-16 pt-8 border-t border-white/[0.06] grid grid-cols-2 md:grid-cols-4 gap-6 text-xs font-mono">
          <div className="flex items-center gap-2.5 text-slate-400">
            <Truck size={16} className="text-amber-400 flex-shrink-0" />
            <span>Pan-India Insured White-Glove Transit</span>
          </div>
          <div className="flex items-center gap-2.5 text-slate-400">
            <ShieldCheck size={16} className="text-amber-400 flex-shrink-0" />
            <span>Cashfree Encrypted UPI & Cards</span>
          </div>
          <div className="flex items-center gap-2.5 text-slate-400">
            <RefreshCw size={16} className="text-amber-400 flex-shrink-0" />
            <span>7-Day Authenticity Guarantee</span>
          </div>
          <div className="flex items-center gap-2.5 text-slate-400">
            <Award size={16} className="text-amber-400 flex-shrink-0" />
            <span>100% Provenance Certified</span>
          </div>
        </div>

        {/* ── Colophon Credits & Copyright ─────────────────────────── */}
        <div className="mt-12 pt-8 border-t border-white/[0.06] flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-500">
          <div>
            <p>© {new Date().getFullYear()} GOGRAB ATELIER GAZETTE. ALL RIGHTS RESERVED.</p>
            <p className="text-[11px] text-slate-600 mt-1">
              Conceived & Engineered by <span className="text-slate-400">Casual Coders</span>: Kallanagoudra Gurubasavaraj, Sagar ITI, Prisha A, Anusha A.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] uppercase text-slate-600">Powered by</span>
            <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[11px] font-semibold">
              Cashfree Payments
            </span>
            <span className="px-2 py-0.5 rounded bg-white/[0.04] border border-white/10 text-slate-300 text-[11px]">
              Supabase RLS
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
