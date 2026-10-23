import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Mail, Lock, User, Phone, Store, MapPin, AlertCircle, CheckCircle, Copy } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { vendorSignupSchema } from '@/lib/validators'
import { generateVendorId } from '@/utils/vendorId'
import { ROUTES } from '@/constants/routes'
import toast from 'react-hot-toast'

export default function VendorSignup() {
  const navigate  = useNavigate()
  const [showPw,     setShowPw]     = useState(false)
  const [loading,    setLoading]    = useState(false)
  const [success,    setSuccess]    = useState(null) // { vendorId }
  const [vendorId]                  = useState(() => generateVendorId())

  const { register, handleSubmit, formState: { errors }, setError } = useForm({
    resolver: zodResolver(vendorSignupSchema),
  })

  const onSubmit = async ({ business_name, owner_name, email, phone, address, password }) => {
    setLoading(true)

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: owner_name, phone, role: 'vendor' },
        emailRedirectTo: `${window.location.origin}/vendor/login`,
      },
    })

    if (error) {
      setLoading(false)
      if (error.message.includes('already registered')) {
        setError('email', { message: 'This email is already registered.' })
      } else {
        setError('root', { message: error.message })
      }
      return
    }

    // Insert vendor record (profile created by DB trigger)
    if (data.user) {
      await supabase.from('vendors').insert({
        profile_id:    data.user.id,
        vendor_id:     vendorId,
        business_name,
        owner_name,
        address,
      })
    }

    setLoading(false)
    setSuccess({ vendorId })
    toast.success('Vendor account created!')
  }

  const copyVendorId = () => {
    navigator.clipboard.writeText(success?.vendorId ?? vendorId)
    toast.success('Vendor ID copied!')
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center space-y-6 animate-fade-in">
          <div className="w-20 h-20 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center mx-auto">
            <CheckCircle size={40} className="text-green-400" />
          </div>
          <h2 className="font-display text-2xl font-bold">Store Registered!</h2>
          <p className="text-slate-400">
            Your verification email is on its way. Here is your Vendor ID — keep it safe!
          </p>
          <div className="card p-4 flex items-center gap-3">
            <div className="flex-1 text-left">
              <p className="text-xs text-slate-400 mb-1">Your Vendor ID</p>
              <p className="font-display text-2xl font-bold gradient-text">{success.vendorId}</p>
            </div>
            <button onClick={copyVendorId} className="btn btn-secondary p-2" aria-label="Copy">
              <Copy size={18} />
            </button>
          </div>
          <Link to={ROUTES.VENDOR_LOGIN} className="btn btn-primary w-full py-3">
            Go to Vendor Login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex flex-1 items-center justify-center p-12 relative overflow-hidden bg-surface-card">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl" />
        <div className="relative z-10 text-white text-center space-y-6 max-w-md">
          <div className="w-20 h-20 rounded-3xl gradient-brand flex items-center justify-center mx-auto glow-brand">
            <Store size={40} />
          </div>
          <h1 className="font-display text-4xl font-bold">Start Selling Today</h1>
          <p className="text-slate-300 text-lg">Join thousands of vendors on GoGrab's marketplace.</p>

          {/* Preview Vendor ID */}
          <div className="glass rounded-2xl p-5 border border-surface-border text-left space-y-2">
            <p className="text-xs text-slate-400">Your auto-generated Vendor ID</p>
            <p className="font-display text-3xl font-bold gradient-text">{vendorId}</p>
            <p className="text-xs text-slate-500">This unique ID identifies your store on GoGrab</p>
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 overflow-y-auto">
        <div className="w-full max-w-md animate-fade-in py-8">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center">
              <Store size={20} className="text-white" />
            </div>
            <span className="font-display font-bold text-2xl gradient-text">GoGrab Vendor</span>
          </div>

          <div className="mb-6">
            <h2 className="font-display text-3xl font-bold">Register Your Store</h2>
            <p className="text-slate-400 mt-2">
              Already a vendor?{' '}
              <Link to={ROUTES.VENDOR_LOGIN} className="text-brand-400 hover:text-brand-300 font-medium">
                Sign in
              </Link>
            </p>
          </div>

          {/* Mobile Vendor ID preview */}
          <div className="lg:hidden mb-5 glass rounded-xl p-4 border border-surface-border">
            <p className="text-xs text-slate-400">Your Vendor ID</p>
            <p className="font-display text-xl font-bold gradient-text">{vendorId}</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {errors.root && (
              <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                <AlertCircle size={18} className="flex-shrink-0" />
                {errors.root.message}
              </div>
            )}

            {/* Business Name */}
            <div className="form-group">
              <label className="form-label" htmlFor="business_name">Business Name</label>
              <div className="relative">
                <Store size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input id="business_name" type="text" placeholder="Your Store Name" className={`input pl-9 ${errors.business_name ? 'input-error' : ''}`} {...register('business_name')} />
              </div>
              {errors.business_name && <p className="form-error"><AlertCircle size={13}/>{errors.business_name.message}</p>}
            </div>

            {/* Owner Name */}
            <div className="form-group">
              <label className="form-label" htmlFor="owner_name">Owner Name</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input id="owner_name" type="text" placeholder="Full legal name" className={`input pl-9 ${errors.owner_name ? 'input-error' : ''}`} {...register('owner_name')} />
              </div>
              {errors.owner_name && <p className="form-error"><AlertCircle size={13}/>{errors.owner_name.message}</p>}
            </div>

            {/* Email */}
            <div className="form-group">
              <label className="form-label" htmlFor="vendor-signup-email">Business Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input id="vendor-signup-email" type="email" placeholder="business@example.com" className={`input pl-9 ${errors.email ? 'input-error' : ''}`} {...register('email')} />
              </div>
              {errors.email && <p className="form-error"><AlertCircle size={13}/>{errors.email.message}</p>}
            </div>

            {/* Phone */}
            <div className="form-group">
              <label className="form-label" htmlFor="vendor-phone">Phone</label>
              <div className="relative">
                <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <span className="absolute left-9 top-1/2 -translate-y-1/2 text-slate-400 text-sm border-r border-surface-border pr-2">+91</span>
                <input id="vendor-phone" type="tel" placeholder="98765 43210" className={`input pl-20 ${errors.phone ? 'input-error' : ''}`} {...register('phone')} />
              </div>
              {errors.phone && <p className="form-error"><AlertCircle size={13}/>{errors.phone.message}</p>}
            </div>

            {/* Address */}
            <div className="form-group">
              <label className="form-label" htmlFor="address">Business Address</label>
              <div className="relative">
                <MapPin size={16} className="absolute left-3 top-3 text-slate-400" />
                <textarea
                  id="address"
                  placeholder="Full business address"
                  rows={3}
                  className={`input pl-9 resize-none ${errors.address ? 'input-error' : ''}`}
                  {...register('address')}
                />
              </div>
              {errors.address && <p className="form-error"><AlertCircle size={13}/>{errors.address.message}</p>}
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="vendor-signup-password">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="vendor-signup-password"
                  type={showPw ? 'text' : 'password'}
                  placeholder="Min. 8 chars, 1 uppercase, 1 number, 1 special"
                  className={`input pl-9 pr-10 ${errors.password ? 'input-error' : ''}`}
                  {...register('password')}
                />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  {showPw ? <EyeOff size={16}/> : <Eye size={16}/>}
                </button>
              </div>
              {errors.password && <p className="form-error"><AlertCircle size={13}/>{errors.password.message}</p>}
            </div>

            {/* Confirm Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="vendor-confirm-password">Confirm Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="vendor-confirm-password"
                  type="password"
                  placeholder="Re-enter password"
                  className={`input pl-9 ${errors.confirm_password ? 'input-error' : ''}`}
                  {...register('confirm_password')}
                />
              </div>
              {errors.confirm_password && <p className="form-error"><AlertCircle size={13}/>{errors.confirm_password.message}</p>}
            </div>

            <button
              id="vendor-signup-submit"
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full py-3 text-base"
            >
              {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Register Store'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
