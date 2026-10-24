import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Mail, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { forgotPasswordSchema } from '@/lib/validators'
import { ROUTES } from '@/constants/routes'
import GoGrabLogo from '@/components/common/GoGrabLogo'
import { BotanicalFlourish } from '@/components/common/BotanicalDecoration'
import { Button, Input } from '@/components/ui'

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
    } catch {
      setError('root', { message: 'An unexpected error occurred. Please try again later.' })
    } finally {
      setLoading(false)
    }
  }

  const backLoginUrl = isVendor ? ROUTES.VENDOR_LOGIN : ROUTES.CUSTOMER_LOGIN

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#F4F1E8] relative overflow-hidden font-sans">
      <BotanicalFlourish position="top-right" opacity={0.3} />
      <BotanicalFlourish position="bottom-left" opacity={0.25} />

      <div className="w-full max-w-md bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-8 sm:p-10 shadow-soft animate-fade-in relative z-10 space-y-6">
        <div className="flex justify-center pb-2">
          <GoGrabLogo variant={isVendor ? 'vendor' : 'customer'} size="md" />
        </div>

        {submitted ? (
          <div className="text-center space-y-5 animate-slide-up">
            <div className="w-16 h-16 rounded-full bg-[#254336]/10 text-[#254336] border border-[#254336]/25 flex items-center justify-center mx-auto">
              <CheckCircle2 size={36} />
            </div>

            <div className="space-y-2">
              <h2 className="font-serif text-2xl font-bold text-[#1F2A24]">
                Check Your Inbox
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7A70] leading-relaxed">
                If an account exists for this email, we’ve sent instructions to reset your password.
              </p>
            </div>

            <Link
              to={backLoginUrl}
              className="btn btn-primary w-full py-3 text-sm font-bold"
            >
              Back to Login
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
                Reset Password
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7A70]">
                Enter your registered email address and we will send you a secure password reset link.
              </p>
            </div>

            {errors.root && (
              <div className="p-3 rounded-xl bg-[#F78B83]/15 border border-[#F78B83]/30 text-[#C53030] text-xs font-semibold flex items-center gap-2">
                <AlertCircle size={16} className="shrink-0" />
                <span>{errors.root.message}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                leftIcon={Mail}
                error={errors.email?.message}
                {...register('email')}
              />

              <Button
                type="submit"
                variant="primary"
                loading={loading}
                className="w-full h-11 text-sm font-bold mt-2"
              >
                Send Reset Link
              </Button>
            </form>

            <div className="pt-2 text-center">
              <Link
                to={backLoginUrl}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B7A70] hover:text-[#254336] transition-colors"
              >
                <ArrowLeft size={14} />
                <span>Back to {isVendor ? 'Vendor' : 'Customer'} Login</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
