import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Mail, Lock, User, Phone, CheckCircle2, AlertCircle, Sparkles, Heart, ShieldCheck } from 'lucide-react'
import { supabase, getSupabaseConfigStatus } from '@/lib/supabaseClient'
import { customerSignupSchema } from '@/lib/validators'
import { ROUTES } from '@/constants/routes'
import toast from 'react-hot-toast'
import Logo from '@/components/common/Logo'
import { BotanicalFlourish, BotanicalCrest } from '@/components/common/BotanicalDecoration'
import { Button, Input, Checkbox } from '@/components/ui'

export default function CustomerSignup() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [agreed, setAgreed] = useState(true)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm({ resolver: zodResolver(customerSignupSchema) })

  const onInvalid = (formErrors) => {
    console.warn('Customer signup form validation errors:', formErrors)
    const firstError = Object.values(formErrors)[0]?.message
    if (firstError) {
      setError('root', { message: firstError })
    }
  }

  const onSubmit = async ({ full_name, email, phone, password }) => {
    if (!agreed) {
      setError('root', { message: 'Please accept the Terms of Service to continue.' })
      return
    }

    setLoading(true)
    try {
      const config = getSupabaseConfigStatus()
      if (!config.valid) {
        setError('root', { message: config.error })
        return
      }

      const cleanPhone = phone && phone.trim() ? phone.trim() : null

      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: { full_name: full_name.trim(), phone: cleanPhone, role: 'customer' },
          emailRedirectTo: `${window.location.origin}/customer/login`,
        },
      })

      if (error) {
        if (error.status === 429 || error.message?.includes('rate limit') || error.code === 'over_email_send_rate_limit') {
          setError('root', {
            message: 'Too many signup attempts or email rate limit exceeded. Please wait a few minutes before trying again.',
          })
        } else if (error.message.includes('Invalid API key') || error.status === 401) {
          setError('root', {
            message:
              'Invalid Supabase API key: Check VITE_SUPABASE_ANON_KEY in your .env file.',
          })
        } else if (error.message.includes('already registered')) {
          setError('email', { message: 'This email is already registered. Please sign in instead.' })
        } else {
          setError('root', { message: error.message || 'Registration failed. Please try again.' })
        }
        return
      }

      if (data?.session && data?.user) {
        try {
          await supabase.rpc('register_user_profile', {
            p_role: 'customer',
            p_full_name: full_name.trim(),
            p_phone: cleanPhone,
          })
        } catch {}
      }

      setSuccess(true)
      toast.success('Verification link sent!')
    } catch (err) {
      console.error('Customer signup error:', err)
      setError('root', { message: err.message || 'Unable to connect to Go Grab authentication server.' })
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-[#F4F1E8] flex items-center justify-center p-6 relative overflow-hidden font-sans">
        <BotanicalFlourish position="top-right" opacity={0.3} />
        <BotanicalFlourish position="bottom-left" opacity={0.25} />

        <div className="max-w-md w-full bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-8 sm:p-10 text-center space-y-6 shadow-soft animate-slide-up relative z-10">
          <div className="w-16 h-16 rounded-full bg-[#254336]/10 text-[#254336] border border-[#254336]/25 flex items-center justify-center mx-auto">
            <CheckCircle2 size={36} />
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
              Check your email
            </h2>
            <p className="text-xs sm:text-sm text-[#6B7A70] leading-relaxed">
              We sent an account activation link to your email address. Tap the link to verify your account, then sign in to begin exploring.
            </p>
          </div>

          <Link
            to={ROUTES.CUSTOMER_LOGIN}
            className="btn btn-primary w-full py-3 text-sm font-bold"
          >
            Go to Customer Login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F4F1E8] flex font-sans">
      {/* ── Left Panel (Green Botanical Panel) ─────────────────── */}
      <div className="hidden lg:flex flex-1 bg-[#254336] text-[#FAF8F2] p-12 lg:p-16 relative flex-col justify-between overflow-hidden select-none">
        <BotanicalFlourish position="top-right" color="#E8E0CC" opacity={0.3} />
        <BotanicalFlourish position="bottom-left" color="#6B8F71" opacity={0.25} />

        <div className="relative z-10">
          <Logo variant="full" size="md" onDark={true} alt="Go Grab" />
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <div className="space-y-3">
            <span className="text-xs font-semibold tracking-widest text-[#E8E0CC] uppercase">
              Free Membership
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#FAF8F2] leading-tight">
              Start Local. Shop Across India.
            </h1>
            <p className="text-sm text-[#E8E0CC]/90 leading-relaxed">
              Create your customer account to track orders, curate your craft wishlist, and checkout effortlessly across verified local stores.
            </p>
          </div>

          <div className="space-y-3.5 pt-4 border-t border-white/15">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-[#E8E0CC] mt-0.5">
                <Sparkles size={16} />
              </div>
              <div className="text-xs">
                <p className="font-bold text-[#FAF8F2]">Personalized Discovery</p>
                <p className="text-[#E8E0CC]/80 mt-0.5">Get recommendations curated by artisans and your favorite neighborhood sellers.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-[#E8E0CC] mt-0.5">
                <Heart size={16} />
              </div>
              <div className="text-xs">
                <p className="font-bold text-[#FAF8F2]">Wishlist Syncing</p>
                <p className="text-[#E8E0CC]/80 mt-0.5">Shortlist handcrafted treasures across devices without losing your cart.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-[#E8E0CC] mt-0.5">
                <ShieldCheck size={16} />
              </div>
              <div className="text-xs">
                <p className="font-bold text-[#FAF8F2]">Zero Markup Guarantee</p>
                <p className="text-[#E8E0CC]/80 mt-0.5">Pay direct seller prices with completely transparent local delivery fees.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-[#E8E0CC]/75">
          <p>© 2026 Go Grab • Local. Together.</p>
        </div>
      </div>

      {/* ── Right Panel (Form Card) ────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative overflow-y-auto">
        <BotanicalFlourish position="top-left" opacity={0.2} className="lg:hidden" />

        <div className="w-full max-w-md bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-6 sm:p-10 shadow-soft animate-fade-in relative z-10 space-y-6 my-auto">
          {/* Mobile Logo Header */}
          <div className="lg:hidden flex justify-center pb-2">
            <Logo variant="full" size="md" alt="Go Grab" />
          </div>

          <div className="space-y-1">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
              Create Account
            </h2>
            <p className="text-xs sm:text-sm text-[#6B7A70]">
              Already registered?{' '}
              <Link
                to={ROUTES.CUSTOMER_LOGIN}
                className="text-[#254336] font-bold hover:underline"
              >
                Sign in here
              </Link>
            </p>
          </div>

          {errors.root && (
            <div className="p-3 rounded-xl bg-[#F78B83]/15 border border-[#F78B83]/30 text-[#C53030] text-xs font-semibold flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{errors.root.message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-4">
            <Input
              label="Full Name"
              type="text"
              autoComplete="name"
              placeholder="e.g. Ananya Sen"
              leftIcon={User}
              error={errors.full_name?.message}
              {...register('full_name')}
            />

            <Input
              label="Email Address"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              leftIcon={Mail}
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Mobile Number (Optional)"
              type="tel"
              autoComplete="tel"
              placeholder="10-digit mobile number"
              leftIcon={Phone}
              error={errors.phone?.message}
              {...register('phone')}
            />

            <Input
              label="Create Password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 chars (1 uppercase, 1 number, 1 symbol)"
              leftIcon={Lock}
              error={errors.password?.message}
              {...register('password')}
            />

            <Input
              label="Confirm Password"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              leftIcon={Lock}
              error={errors.confirm_password?.message}
              {...register('confirm_password')}
            />

            <div className="pt-1">
              <Checkbox
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                label="I agree to Go Grab Terms of Service and Privacy Policy"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              loading={loading}
              disabled={loading}
              className="w-full h-11 text-sm font-bold mt-2"
            >
              Create Customer Account
            </Button>
          </form>

          <div className="pt-4 border-t border-[#E2DCCB]/60 text-center">
            <p className="text-xs text-[#6B7A70]">
              Are you a local business or producer?{' '}
              <Link
                to={ROUTES.VENDOR_SIGNUP}
                className="text-[#254336] font-bold hover:underline"
              >
                Register as a Seller
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
