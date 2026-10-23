import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Mail, ArrowLeft, CheckCircle2, AlertCircle, ShoppingBag } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { forgotPasswordSchema } from '@/lib/validators'
import { ROUTES } from '@/constants/routes'

export default function ForgotPassword() {
  const location = useLocation()
  const isVendor = location.pathname.includes('/vendor')
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
  })

  const onSubmit = async ({ email }) => {
    setLoading(true)
    try {
      const redirectUrl = `${window.location.origin}${isVendor ? ROUTES.VENDOR_RESET : ROUTES.CUSTOMER_RESET}`
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: redirectUrl,
      })

      if (error) {
        setError('root', { message: error.message || 'Unable to send reset instructions. Please try again.' })
        setLoading(false)
        return
      }

      setSubmitted(true)
    } catch (err) {
      setError('root', { message: 'An unexpected error occurred. Please try again later.' })
    } finally {
      setLoading(false)
    }
  }

  const backLoginUrl = isVendor ? ROUTES.VENDOR_LOGIN : ROUTES.CUSTOMER_LOGIN

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-[#090a0f]">
      <div className="w-full max-w-md bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-8 shadow-md animate-fade-in">
        
        {/* Brand Header */}
        <div className="flex items-center gap-2 mb-6">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-sm">
            <ShoppingBag size={20} />
          </div>
          <div>
            <span className="font-display font-bold text-xl text-slate-900 dark:text-white">GoGrab</span>
            <span className="block text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {isVendor ? 'Vendor Portal' : 'Customer Account'}
            </span>
          </div>
        </div>

        {submitted ? (
          <div className="space-y-6 text-center py-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 size={36} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Check Your Inbox</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                We’ve sent password reset instructions to your email address if an account exists with that email.
              </p>
            </div>
            <Link
              to={backLoginUrl}
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors shadow-sm"
            >
              <ArrowLeft size={16} /> Return to Login
            </Link>
          </div>
        ) : (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Reset Password</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Enter your registered {isVendor ? 'business email' : 'account email'} to receive a secure password recovery link.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              {errors.root && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs">
                  <AlertCircle size={16} className="shrink-0" />
                  {errors.root.message}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300" htmlFor="reset-email">
                  Email Address
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="reset-email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
                    {...register('email')}
                  />
                </div>
                {errors.email && (
                  <p className="text-[11px] text-rose-500 mt-1">{errors.email.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold text-sm transition-colors shadow-sm cursor-pointer flex items-center justify-center gap-2"
              >
                {loading ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  'Send Reset Link'
                )}
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-white/5 text-center">
              <Link
                to={backLoginUrl}
                className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-emerald-600 font-semibold"
              >
                <ArrowLeft size={14} /> Back to Sign In
              </Link>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
