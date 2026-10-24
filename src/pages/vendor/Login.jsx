import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Mail, Lock, Store, AlertCircle } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { vendorLoginSchema } from '@/lib/validators'
import { ROUTES } from '@/constants/routes'
import toast from 'react-hot-toast'

export default function VendorLogin() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const from      = location.state?.from?.pathname ?? ROUTES.VENDOR_DASHBOARD
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors }, setError } = useForm({
    resolver: zodResolver(vendorLoginSchema),
  })

  const onSubmit = async ({ email, password }) => {
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setLoading(false)
      if (error.message.includes('Email not confirmed')) {
        setError('root', { message: 'Please verify your email first.' })
      } else {
        setError('root', { message: 'Incorrect email or password.' })
      }
      return
    }

    const { data: { user } } = await supabase.auth.getUser()
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile?.role !== 'vendor') {
      await supabase.auth.signOut()
      setLoading(false)
      setError('root', { message: 'This account is not a vendor account. Please use Customer Login.' })
      return
    }

    // Save vendor role
    localStorage.setItem('gograb_last_role', 'vendor')

    // Check if vendor record is complete; if incomplete send to onboarding first
    const { data: vendorData } = await supabase
      .from('vendors')
      .select('id, business_name')
      .eq('profile_id', user.id)
      .single()

    toast.success('Welcome back, Vendor! 🏪')

    if (!vendorData || !vendorData.business_name) {
      navigate(ROUTES.VENDOR_ONBOARDING, { replace: true })
    } else {
      navigate(from, { replace: true })
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex flex-1 items-center justify-center p-12 relative overflow-hidden bg-surface-card">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-brand-600/10 rounded-full blur-3xl" />
        <div className="relative z-10 text-white text-center space-y-6 max-w-md">
          <div className="w-20 h-20 rounded-3xl gradient-brand flex items-center justify-center mx-auto glow-brand-lg">
            <Store size={40} />
          </div>
          <h1 className="font-display text-4xl font-bold">Vendor Portal</h1>
          <p className="text-slate-300 text-lg">
            Manage your store, products, and orders all in one place.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-4">
            {['Product Management', 'Order Tracking', 'Earnings Dashboard', 'Auto Vendor ID'].map((f) => (
              <div key={f} className="glass rounded-xl p-3 text-sm text-slate-300 border border-surface-border">
                {f}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md animate-fade-in">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center">
              <Store size={20} className="text-white" />
            </div>
            <span className="font-display font-bold text-2xl gradient-text">GoGrab Vendor</span>
          </div>

          <div className="mb-8">
            <h2 className="font-display text-3xl font-bold">Vendor Login</h2>
            <p className="text-slate-400 mt-2">
              New vendor?{' '}
              <Link to={ROUTES.VENDOR_SIGNUP} className="text-brand-400 hover:text-brand-300 font-medium">
                Register your store
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            {errors.root && (
              <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                <AlertCircle size={18} className="flex-shrink-0" />
                {errors.root.message}
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="vendor-email">Business Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="vendor-email"
                  type="email"
                  placeholder="business@example.com"
                  className={`input pl-9 ${errors.email ? 'input-error' : ''}`}
                  {...register('email')}
                />
              </div>
              {errors.email && <p className="form-error"><AlertCircle size={13} />{errors.email.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="vendor-password">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="vendor-password"
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  className={`input pl-9 pr-10 ${errors.password ? 'input-error' : ''}`}
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="form-error"><AlertCircle size={13} />{errors.password.message}</p>}
              <div className="flex justify-end">
                <Link to={ROUTES.VENDOR_FORGOT} className="text-xs text-slate-400 hover:text-brand-400 mt-1">
                  Forgot password?
                </Link>
              </div>
            </div>

            <button
              id="vendor-login-submit"
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full py-3 text-base"
            >
              {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Sign In to Vendor Portal'}
            </button>
          </form>

          <div className="mt-6 divider">or</div>
          <div className="mt-6 p-4 rounded-xl border border-surface-border text-center space-y-2">
            <p className="text-sm text-slate-400">Shopping on GoGrab?</p>
            <Link to={ROUTES.CUSTOMER_LOGIN} id="go-to-customer-login" className="btn btn-secondary w-full text-sm">
              Customer Login →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
