import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Mail, Lock, ShoppingBag, ArrowRight, ShieldCheck, Heart, Sparkles, AlertCircle } from 'lucide-react'
import { supabase, getSupabaseConfigStatus } from '@/lib/supabaseClient'
import { customerLoginSchema } from '@/lib/validators'
import { ROUTES } from '@/constants/routes'
import toast from 'react-hot-toast'
import Logo from '@/components/common/Logo'
import { BotanicalFlourish } from '@/components/common/BotanicalDecoration'
import { Button, Input } from '@/components/ui'

export default function CustomerLogin() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname ?? ROUTES.CUSTOMER_HOME
  const [loading, setLoading] = useState(false)
  const [wrongRole, setWrongRole] = useState(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    clearErrors,
  } = useForm({ resolver: zodResolver(customerLoginSchema) })

  const onInvalid = (formErrors) => {
    console.warn('Customer login form validation errors:', formErrors)
    const firstError = Object.values(formErrors)[0]?.message
    if (firstError) {
      setError('root', { message: firstError })
    }
  }

  const onSubmit = async ({ email: identifier, password }) => {
    setLoading(true)
    setWrongRole(null)
    clearErrors('root')

    try {
      const config = getSupabaseConfigStatus()
      if (!config.valid) {
        setError('root', { message: config.error })
        return
      }

      const rawId = (identifier || '').trim()
      const isEmail = rawId.includes('@')
      const cleanDigits = rawId.replace(/[\s-]/g, '').replace(/^\+91/, '')
      const isPhone = /^[6-9]\d{9}$/.test(cleanDigits)

      let authResult

      if (isEmail) {
        authResult = await supabase.auth.signInWithPassword({
          email: rawId.toLowerCase(),
          password,
        })
      } else if (isPhone) {
        const formattedPhone = `+91${cleanDigits}`
        authResult = await supabase.auth.signInWithPassword({
          phone: formattedPhone,
          password,
        })
      } else {
        setError('root', {
          message: 'Please enter a valid email address or 10-digit mobile number.',
        })
        return
      }

      const { data, error } = authResult

      if (error) {
        if (
          error.code === 'phone_provider_disabled' ||
          error.message?.includes('Phone logins are disabled') ||
          error.message?.includes('Unsupported phone provider')
        ) {
          setError('root', {
            message:
              'SMS/Phone login is not enabled on this Go Grab project. Please sign in using your registered email address (e.g. you@example.com).',
          })
        } else if (error.message.includes('Invalid API key') || error.status === 401) {
          setError('root', {
            message:
              'Invalid Supabase API key: Check VITE_SUPABASE_ANON_KEY in your .env file.',
          })
        } else if (error.message.includes('Email not confirmed')) {
          setError('root', { message: 'Please verify your email address before logging in.' })
        } else if (error.message.includes('Invalid login credentials') || error.code === 'invalid_credentials') {
          if (isPhone) {
            setError('root', {
              message:
                'Mobile number is not registered or password is incorrect. If you registered with email, please sign in with your email address.',
            })
          } else {
            setError('root', {
              message: 'Incorrect email or password. Please verify your credentials or create an account.',
            })
          }
        } else {
          setError('root', { message: error.message || 'Authentication failed. Please try again.' })
        }
        return
      }

      // Verify this user is actually a customer from database profile
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setError('root', { message: 'Authentication failed. Please try again.' })
        return
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('id, role, full_name')
        .eq('id', user.id)
        .maybeSingle()

      const userRole = profile?.role

      if (userRole && userRole !== 'customer') {
        await supabase.auth.signOut()
        setWrongRole('vendor')
        setError('root', { message: 'This is a vendor account. Please use Vendor login.' })
        return
      }

      localStorage.setItem('gograb_last_role', 'customer')
      toast.success('Welcome back to Go Grab! 👋')
      navigate(from === '/' ? ROUTES.CUSTOMER_HOME : from, { replace: true })
    } catch (err) {
      console.error('Customer login error:', err)
      setError('root', {
        message: err.message || 'Unable to connect to Go Grab authentication server. Please check your network.',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F1E8] flex">
      {/* ── Left Panel (Green Botanical Panel) ─────────────────── */}
      <div className="hidden lg:flex flex-1 bg-[#254336] text-[#FAF8F2] p-12 lg:p-16 relative flex-col justify-between overflow-hidden select-none">
        <BotanicalFlourish position="top-right" color="#E8E0CC" opacity={0.3} />
        <BotanicalFlourish position="bottom-left" color="#6B8F71" opacity={0.25} />

        {/* Top Logo */}
        <div className="relative z-10">
          <Logo variant="full" size="md" onDark={true} alt="Go Grab" />
        </div>

        {/* Center Copy & Benefit List */}
        <div className="relative z-10 max-w-md space-y-6">
          <div className="space-y-3">
            <span className="text-xs font-semibold tracking-widest text-[#E8E0CC] uppercase">
              Customer Portal
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#FAF8F2] leading-tight">
              Local finds, from local hands.
            </h1>
            <p className="text-sm text-[#E8E0CC]/90 leading-relaxed font-sans">
              Sign in to manage your orders, saved delivery addresses, and personal wishlist across neighborhood shops in India.
            </p>
          </div>

          <div className="space-y-3.5 pt-4 border-t border-white/15">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-[#E8E0CC] mt-0.5">
                <Heart size={16} />
              </div>
              <div className="text-xs">
                <p className="font-bold text-[#FAF8F2]">Support Local Artisans</p>
                <p className="text-[#E8E0CC]/80 mt-0.5">Every purchase directly supports small enterprises & neighborhood craftspeople.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-[#E8E0CC] mt-0.5">
                <ShieldCheck size={16} />
              </div>
              <div className="text-xs">
                <p className="font-bold text-[#FAF8F2]">Secure Checkout & Guarantee</p>
                <p className="text-[#E8E0CC]/80 mt-0.5">Encrypted UPI and card payments powered by Cashfree sandbox protection.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-[#E8E0CC] mt-0.5">
                <Sparkles size={16} />
              </div>
              <div className="text-xs">
                <p className="font-bold text-[#FAF8F2]">Doorstep or Pickup</p>
                <p className="text-[#E8E0CC]/80 mt-0.5">Choose fast local home delivery or same-day in-store pickup.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Tagline */}
        <div className="relative z-10 text-xs text-[#E8E0CC]/75">
          <p>© 2026 Go Grab • Start Local. Shop Across India.</p>
        </div>
      </div>

      {/* ── Right Panel (Form Card) ────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative overflow-hidden">
        <BotanicalFlourish position="top-left" opacity={0.2} className="lg:hidden" />

        <div className="w-full max-w-md bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-6 sm:p-10 shadow-soft animate-fade-in relative z-10 space-y-6">
          {/* Mobile Logo Header */}
          <div className="lg:hidden flex justify-center pb-2">
            <Logo variant="full" size="md" alt="Go Grab" />
          </div>

          <div className="space-y-1">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
              Customer Sign In
            </h2>
            <p className="text-xs sm:text-sm text-[#6B7A70]">
              Don't have an account?{' '}
              <Link
                to={ROUTES.CUSTOMER_SIGNUP}
                className="text-[#254336] font-bold hover:underline"
              >
                Create one now
              </Link>
            </p>
          </div>

          {errors.root && (
            <div className="p-4 rounded-xl bg-[#F78B83]/15 border border-[#F78B83]/30 text-[#C53030] text-xs font-semibold space-y-2.5">
              <div className="flex items-start gap-2">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{errors.root.message}</span>
              </div>
              {wrongRole === 'vendor' && (
                <div className="pt-1">
                  <Link
                    to={ROUTES.VENDOR_LOGIN}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#254336] text-white text-xs font-bold hover:bg-[#1D362B] transition-colors shadow-xs"
                  >
                    Go to Vendor Login →
                  </Link>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-4">
            <Input
              label="Email or Mobile Number"
              type="text"
              autoComplete="username"
              placeholder="you@example.com or 10-digit mobile"
              leftIcon={Mail}
              error={errors.email?.message}
              {...register('email')}
            />

            <div>
              <Input
                label="Password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                leftIcon={Lock}
                error={errors.password?.message}
                {...register('password')}
              />
              <div className="flex justify-end pt-1.5">
                <Link
                  to={ROUTES.CUSTOMER_FORGOT}
                  className="text-xs text-[#6B8F71] hover:text-[#254336] font-semibold hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              loading={loading}
              disabled={loading}
              className="w-full h-11 text-sm font-bold mt-2"
            >
              Sign In to Go Grab
            </Button>
          </form>

          <div className="pt-4 border-t border-[#E2DCCB]/60 text-center space-y-3">
            <p className="text-xs text-[#6B7A70]">
              Looking to sell your products?{' '}
              <Link
                to={ROUTES.VENDOR_LOGIN}
                className="text-[#254336] font-bold hover:underline"
              >
                Go to Vendor Login
              </Link>
            </p>
            <div>
              <Link
                to={ROUTES.CUSTOMER_HOME}
                className="text-xs font-semibold text-[#6B7A70] hover:text-[#1F2A24]"
              >
                ← Continue browsing as guest
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
