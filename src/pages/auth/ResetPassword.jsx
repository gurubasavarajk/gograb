import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Lock, CheckCircle2, AlertCircle } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { ROUTES } from '@/constants/routes'
import toast from 'react-hot-toast'
import GoGrabLogo from '@/components/common/GoGrabLogo'
import { BotanicalFlourish } from '@/components/common/BotanicalDecoration'
import { Button, Input } from '@/components/ui'

const resetPasswordFormSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export default function ResetPassword() {
  const navigate = useNavigate()
  const location = useLocation()
  const isVendor = location.pathname.includes('/vendor')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm({
    resolver: zodResolver(resetPasswordFormSchema),
  })

  const onSubmit = async ({ password }) => {
    setLoading(true)
    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) {
        setError('root', { message: error.message || 'Failed to update password.' })
        setLoading(false)
        return
      }

      setSuccess(true)
      toast.success('Password updated successfully!')
      setTimeout(() => {
        navigate(isVendor ? ROUTES.VENDOR_LOGIN : ROUTES.CUSTOMER_LOGIN)
      }, 2000)
    } catch {
      setError('root', { message: 'An unexpected error occurred. Please try again.' })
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

        {success ? (
          <div className="text-center space-y-5 animate-slide-up">
            <div className="w-16 h-16 rounded-full bg-[#254336]/10 text-[#254336] border border-[#254336]/25 flex items-center justify-center mx-auto">
              <CheckCircle2 size={36} />
            </div>

            <div className="space-y-2">
              <h2 className="font-serif text-2xl font-bold text-[#1F2A24]">
                Password Updated!
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7A70]">
                Your password has been changed. Redirecting to login...
              </p>
            </div>

            <Link
              to={backLoginUrl}
              className="btn btn-primary w-full py-3 text-sm font-bold"
            >
              Sign In Now
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
                Create New Password
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7A70]">
                Choose a strong new password for your Go Grab account.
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
                label="New Password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 8 characters"
                leftIcon={Lock}
                error={errors.password?.message}
                {...register('password')}
              />

              <Input
                label="Confirm New Password"
                type="password"
                autoComplete="new-password"
                placeholder="Re-enter your new password"
                leftIcon={Lock}
                error={errors.confirmPassword?.message}
                {...register('confirmPassword')}
              />

              <Button
                type="submit"
                variant="primary"
                loading={loading}
                className="w-full h-11 text-sm font-bold mt-2"
              >
                Set New Password
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
