import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Mail,
  Lock,
  User,
  Phone,
  Store,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Copy,
  QrCode,
  Truck,
  TrendingUp,
} from 'lucide-react'
import { supabase, getSupabaseConfigStatus } from '@/lib/supabaseClient'
import { vendorSignupSchema } from '@/lib/validators'
import { generateVendorId } from '@/utils/vendorId'
import { ROUTES } from '@/constants/routes'
import toast from 'react-hot-toast'
import Logo from '@/components/common/Logo'
import { BotanicalFlourish } from '@/components/common/BotanicalDecoration'
import { Button, Input } from '@/components/ui'

export default function VendorSignup() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(null)
  const [vendorId] = useState(() => generateVendorId())

  const { register, handleSubmit, formState: { errors }, setError } = useForm({
    resolver: zodResolver(vendorSignupSchema),
  })

  const onInvalid = (formErrors) => {
    console.warn('Vendor signup form validation errors:', formErrors)
    const firstError = Object.values(formErrors)[0]?.message
    if (firstError) {
      setError('root', { message: firstError })
    }
  }

  const onSubmit = async ({ business_name, owner_name, email, phone, address, password }) => {
    setLoading(true)
    try {
      const config = getSupabaseConfigStatus()
      if (!config.valid) {
        setError('root', { message: config.error })
        return
      }

      const cleanPhone = phone ? phone.trim() : null

      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            full_name: owner_name.trim(),
            phone: cleanPhone,
            role: 'vendor',
            business_name: business_name.trim(),
            address: address.trim(),
            vendor_id: vendorId,
          },
          emailRedirectTo: `${window.location.origin}/vendor/login`,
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
          setError('root', { message: error.message || 'Vendor registration failed. Please try again.' })
        }
        return
      }

      // If session is active immediately, ensure atomic profile & vendor linkage
      if (data?.session && data?.user) {
        try {
          await supabase.rpc('register_user_profile', {
            p_role: 'vendor',
            p_full_name: owner_name.trim(),
            p_phone: cleanPhone,
            p_business_name: business_name.trim(),
            p_address: address.trim(),
            p_vendor_id: vendorId,
          })
        } catch {
          // Fallback direct insert if RPC not yet deployed
          try {
            await supabase.from('vendors').insert({
              profile_id: data.user.id,
              vendor_id: vendorId,
              business_name: business_name.trim(),
              owner_name: owner_name.trim(),
              address: address.trim(),
            })
          } catch {}
        }
      }

      setSuccess({ vendorId })
      toast.success('Vendor account created!')
    } catch (err) {
      console.error('Vendor signup error:', err)
      setError('root', { message: err.message || 'Unable to connect to Go Grab authentication server.' })
    } finally {
      setLoading(false)
    }
  }

  const copyVendorId = () => {
    navigator.clipboard.writeText(success?.vendorId ?? vendorId)
    toast.success('Vendor ID copied to clipboard!')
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
              Store Registered!
            </h2>
            <p className="text-xs sm:text-sm text-[#6B7A70] leading-relaxed">
              We sent an activation link to your email. Keep your unique Vendor ID safe; it will identify your store catalog on Go Grab.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#E8E0CC]/50 border border-[#E2DCCB] flex items-center justify-between text-left">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7A70]">Your Assigned Vendor ID</p>
              <p className="font-serif text-xl sm:text-2xl font-bold text-[#254336]">{success.vendorId}</p>
            </div>
            <button
              type="button"
              onClick={copyVendorId}
              aria-label="Copy Vendor ID"
              className="p-2 rounded-lg bg-[#FAF8F2] border border-[#E2DCCB] text-[#254336] hover:bg-[#E8E0CC] transition-colors cursor-pointer"
            >
              <Copy size={18} />
            </button>
          </div>

          <Link
            to={ROUTES.VENDOR_LOGIN}
            className="btn btn-primary w-full py-3 text-sm font-bold"
          >
            Go to Seller Console Login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F4F1E8] flex font-sans">
      {/* ── Left Panel (Green Botanical Panel with Seller Value Props) ── */}
      <div className="hidden lg:flex flex-1 bg-[#254336] text-[#FAF8F2] p-12 lg:p-16 relative flex-col justify-between overflow-hidden select-none">
        <BotanicalFlourish position="top-right" color="#E8E0CC" opacity={0.3} />
        <BotanicalFlourish position="bottom-left" color="#6B8F71" opacity={0.25} />

        <div className="relative z-10">
          <Logo variant="full" size="md" onDark={true} alt="Go Grab" />
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <div className="space-y-3">
            <span className="text-xs font-semibold tracking-widest text-[#E8E0CC] uppercase">
              Join as a Verified Seller
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#FAF8F2] leading-tight">
              Create your online presence and reach local buyers.
            </h1>
            <p className="text-sm text-[#E8E0CC]/90 leading-relaxed">
              Showcase your catalog to nearby customers, manage your inventory, and receive payments seamlessly via UPI and cards.
            </p>
          </div>

          <div className="space-y-3.5 pt-4 border-t border-white/15">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-[#E8E0CC] mt-0.5">
                <Store size={16} />
              </div>
              <div className="text-xs">
                <p className="font-bold text-[#FAF8F2]">Zero Setup Friction</p>
                <p className="text-[#E8E0CC]/80 mt-0.5">Instantly launch your store URL and start adding products in under 5 minutes.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-[#E8E0CC] mt-0.5">
                <QrCode size={16} />
              </div>
              <div className="text-xs">
                <p className="font-bold text-[#FAF8F2]">Personalized QR Standee</p>
                <p className="text-[#E8E0CC]/80 mt-0.5">Print high-resolution standees for walk-in customers to view your live catalog.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-[#E8E0CC] mt-0.5">
                <Truck size={16} />
              </div>
              <div className="text-xs">
                <p className="font-bold text-[#FAF8F2]">Flexible Delivery Modes</p>
                <p className="text-[#E8E0CC]/80 mt-0.5">Offer local radius delivery, in-store pickup, or nationwide shipping.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-[#E8E0CC]/75">
          <p>© 2026 Go Grab • Start Local. Shop Across India.</p>
        </div>
      </div>

      {/* ── Right Panel (Form Card) ────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative overflow-y-auto">
        <BotanicalFlourish position="top-left" opacity={0.2} className="lg:hidden" />

        <div className="w-full max-w-md bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-6 sm:p-10 shadow-soft animate-fade-in relative z-10 space-y-6 my-auto">
          <div className="lg:hidden flex justify-center pb-2">
            <Logo variant="full" size="md" alt="Go Grab" />
          </div>

          <div className="space-y-1">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
              Register Your Store
            </h2>
            <p className="text-xs sm:text-sm text-[#6B7A70]">
              Already selling on Go Grab?{' '}
              <Link
                to={ROUTES.VENDOR_LOGIN}
                className="text-[#254336] font-bold hover:underline"
              >
                Sign in to Seller Console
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
              label="Business / Store Name"
              type="text"
              placeholder="e.g. Malgudi Pottery & Crafts"
              leftIcon={Store}
              error={errors.business_name?.message}
              {...register('business_name')}
            />

            <Input
              label="Owner / Contact Name"
              type="text"
              autoComplete="name"
              placeholder="e.g. Ramesh Kumar"
              leftIcon={User}
              error={errors.owner_name?.message}
              {...register('owner_name')}
            />

            <Input
              label="Business Email Address"
              type="email"
              autoComplete="email"
              placeholder="store@example.com"
              leftIcon={Mail}
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Contact Phone / WhatsApp"
              type="tel"
              autoComplete="tel"
              placeholder="10-digit mobile number"
              leftIcon={Phone}
              error={errors.phone?.message}
              {...register('phone')}
            />

            <Input
              label="Physical Store Address (or Town/City)"
              type="text"
              placeholder="Market Road, Hubli, Karnataka"
              leftIcon={MapPin}
              error={errors.address?.message}
              {...register('address')}
            />

            <Input
              label="Create Seller Password"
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

            <Button
              type="submit"
              variant="primary"
              loading={loading}
              disabled={loading}
              className="w-full h-11 text-sm font-bold mt-2"
            >
              Register & Launch Storefront
            </Button>
          </form>

          <div className="pt-4 border-t border-[#E2DCCB]/60 text-center">
            <p className="text-xs text-[#6B7A70]">
              Looking to buy products instead?{' '}
              <Link
                to={ROUTES.CUSTOMER_HOME}
                className="text-[#254336] font-bold hover:underline"
              >
                Browse Marketplace Home
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
