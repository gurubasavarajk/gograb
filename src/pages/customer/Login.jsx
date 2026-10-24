import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Mail, Lock, ShoppingBag, AlertCircle } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { customerLoginSchema } from '@/lib/validators'
import { ROUTES } from '@/constants/routes'
import toast from 'react-hot-toast'

export default function CustomerLogin() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const from      = location.state?.from?.pathname ?? ROUTES.CUSTOMER_HOME
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm({ resolver: zodResolver(customerLoginSchema) })

  const onSubmit = async ({ email, password }) => {
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setLoading(false)
      if (error.message.includes('Email not confirmed')) {
        setError('root', { message: 'Please verify your email before logging in.' })
      } else if (error.message.includes('Invalid login credentials')) {
        setError('root', { message: 'Incorrect email or password.' })
      } else {
        setError('root', { message: error.message })
      }
      return
    }

    // Verify this user is actually a customer
    const { data: { user } } = await supabase.auth.getUser()
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile?.role !== 'customer') {
      await supabase.auth.signOut()
      setLoading(false)
      setError('root', { message: 'This account is not a customer account. Please use Vendor Login.' })
      return
    }

    localStorage.setItem('gograb_last_role', 'customer')
    toast.success('Welcome back! 👋')
    navigate(from === '/' ? ROUTES.CUSTOMER_HOME : from, { replace: true })
  }

  return (
    <div className="min-h-screen flex">
      {/* ── Left Panel (Brand) ─────────────────────────── */}
      <div className="hidden lg:flex flex-1 gradient-brand items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative z-10 text-white text-center space-y-6 max-w-md">
          <div className="w-20 h-20 rounded-3xl bg-white/20 flex items-center justify-center mx-auto backdrop-blur">
            <ShoppingBag size={40} />
          </div>
          <h1 className="font-display text-4xl font-bold">Welcome to GoGrab</h1>
          <p className="text-white/80 text-lg">
            Shop from thousands of verified vendors. Fast delivery, easy returns, secure payments.
          </p>
          <div className="grid grid-cols-3 gap-4 pt-4">
            {['10K+ Products', '500+ Vendors', '50K+ Customers'].map((s) => (
              <div key={s} className="bg-white/10 rounded-xl p-3 backdrop-blur-sm border border-white/20">
                <p className="font-bold text-sm">{s}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right Panel (Form) ──────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md animate-fade-in">

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center">
              <ShoppingBag size={20} className="text-white" />
            </div>
            <span className="font-display font-bold text-2xl gradient-text">GoGrab</span>
          </div>

          <div className="mb-8">
            <h2 className="font-display text-3xl font-bold">Customer Login</h2>
            <p className="text-slate-400 mt-2">
              Don't have an account?{' '}
              <Link to={ROUTES.CUSTOMER_SIGNUP} className="text-brand-400 hover:text-brand-300 font-medium">
                Sign up free
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>

            {/* Root error */}
            {errors.root && (
              <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm animate-fade-in">
                <AlertCircle size={18} className="flex-shrink-0" />
                {errors.root.message}
              </div>
            )}

            {/* Email */}
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  className={`input pl-9 ${errors.email ? 'input-error' : ''}`}
                  {...register('email')}
                />
              </div>
              {errors.email && (
                <p className="form-error"><AlertCircle size={13} />{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="password">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className={`input pl-9 pr-10 ${errors.password ? 'input-error' : ''}`}
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="form-error"><AlertCircle size={13} />{errors.password.message}</p>
              )}
              <div className="flex justify-end">
                <Link
                  to={ROUTES.CUSTOMER_FORGOT}
                  className="text-xs text-slate-400 hover:text-brand-400 transition-colors mt-1"
                >
                  Forgot password?
                </Link>
              </div>
            </div>

            <button
              id="customer-login-submit"
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full py-3 text-base"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 divider">or</div>

          <div className="mt-6 p-4 rounded-xl border border-surface-border text-center space-y-2">
            <p className="text-sm text-slate-400">Are you a vendor?</p>
            <Link
              to={ROUTES.VENDOR_LOGIN}
              id="go-to-vendor-login"
              className="btn btn-secondary w-full text-sm"
            >
              Vendor Login →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
