import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Mail, Lock, User, Phone, ShoppingBag, AlertCircle, CheckCircle } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { customerSignupSchema } from '@/lib/validators'
import { ROUTES } from '@/constants/routes'
import toast from 'react-hot-toast'

export default function CustomerSignup() {
  const navigate  = useNavigate()
  const [showPw,  setShowPw]  = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm({ resolver: zodResolver(customerSignupSchema) })

  const onSubmit = async ({ full_name, email, phone, password }) => {
    setLoading(true)
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name, phone, role: 'customer' },
        emailRedirectTo: `${window.location.origin}/customer/login`,
      },
    })

    setLoading(false)

    if (error) {
      if (error.message.includes('already registered')) {
        setError('email', { message: 'This email is already registered.' })
      } else {
        setError('root', { message: error.message })
      }
      return
    }

    setSuccess(true)
    toast.success('Verification email sent!')
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center space-y-6 animate-fade-in">
          <div className="w-20 h-20 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center mx-auto">
            <CheckCircle size={40} className="text-green-400" />
          </div>
          <h2 className="font-display text-2xl font-bold">Check your email!</h2>
          <p className="text-slate-400">
            We sent a verification link to your email. Click the link to activate your account, then log in.
          </p>
          <Link to={ROUTES.CUSTOMER_LOGIN} className="btn btn-primary w-full py-3">
            Go to Login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex flex-1 gradient-brand items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative z-10 text-white text-center space-y-6 max-w-md">
          <div className="w-20 h-20 rounded-3xl bg-white/20 flex items-center justify-center mx-auto backdrop-blur">
            <ShoppingBag size={40} />
          </div>
          <h1 className="font-display text-4xl font-bold">Join GoGrab</h1>
          <p className="text-white/80 text-lg">
            Create your free account and start shopping from thousands of verified vendors across India.
          </p>
          <ul className="text-left space-y-3 text-white/90">
            {[
              'Free & instant account creation',
              'Cashback & exclusive deals',
              'Easy returns & refunds',
              'Secure UPI & card payments',
            ].map((f) => (
              <li key={f} className="flex items-center gap-3 text-sm">
                <CheckCircle size={16} className="text-white flex-shrink-0" />
                {f}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 overflow-y-auto">
        <div className="w-full max-w-md animate-fade-in py-8">

          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center">
              <ShoppingBag size={20} className="text-white" />
            </div>
            <span className="font-display font-bold text-2xl gradient-text">GoGrab</span>
          </div>

          <div className="mb-8">
            <h2 className="font-display text-3xl font-bold">Create Account</h2>
            <p className="text-slate-400 mt-2">
              Already have an account?{' '}
              <Link to={ROUTES.CUSTOMER_LOGIN} className="text-brand-400 hover:text-brand-300 font-medium">
                Sign in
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

            {/* Full Name */}
            <div className="form-group">
              <label className="form-label" htmlFor="full_name">Full Name</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="full_name"
                  type="text"
                  placeholder="John Doe"
                  autoComplete="name"
                  className={`input pl-9 ${errors.full_name ? 'input-error' : ''}`}
                  {...register('full_name')}
                />
              </div>
              {errors.full_name && <p className="form-error"><AlertCircle size={13} />{errors.full_name.message}</p>}
            </div>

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
              {errors.email && <p className="form-error"><AlertCircle size={13} />{errors.email.message}</p>}
            </div>

            {/* Phone */}
            <div className="form-group">
              <label className="form-label" htmlFor="phone">Mobile Number</label>
              <div className="relative">
                <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <span className="absolute left-9 top-1/2 -translate-y-1/2 text-slate-400 text-sm border-r border-surface-border pr-2">+91</span>
                <input
                  id="phone"
                  type="tel"
                  placeholder="98765 43210"
                  autoComplete="tel"
                  className={`input pl-20 ${errors.phone ? 'input-error' : ''}`}
                  {...register('phone')}
                />
              </div>
              {errors.phone && <p className="form-error"><AlertCircle size={13} />{errors.phone.message}</p>}
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="password">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  placeholder="Min. 8 chars, 1 uppercase, 1 number, 1 special"
                  autoComplete="new-password"
                  className={`input pl-9 pr-10 ${errors.password ? 'input-error' : ''}`}
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="form-error"><AlertCircle size={13} />{errors.password.message}</p>}
            </div>

            {/* Confirm Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="confirm_password">Confirm Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="confirm_password"
                  type="password"
                  placeholder="Re-enter password"
                  autoComplete="new-password"
                  className={`input pl-9 ${errors.confirm_password ? 'input-error' : ''}`}
                  {...register('confirm_password')}
                />
              </div>
              {errors.confirm_password && <p className="form-error"><AlertCircle size={13} />{errors.confirm_password.message}</p>}
            </div>

            <button
              id="customer-signup-submit"
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full py-3 text-base"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : 'Create Account'}
            </button>

            <p className="text-xs text-slate-500 text-center">
              By signing up, you agree to our Terms of Service and Privacy Policy.
            </p>
          </form>

          <div className="mt-6 divider">or</div>
          <div className="mt-6 p-4 rounded-xl border border-surface-border text-center space-y-2">
            <p className="text-sm text-slate-400">Want to sell on GoGrab?</p>
            <Link to={ROUTES.VENDOR_SIGNUP} id="go-to-vendor-signup" className="btn btn-secondary w-full text-sm">
              Become a Vendor →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
