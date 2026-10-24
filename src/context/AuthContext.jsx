import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  // Fetch profile including trusted role from public.profiles
  const fetchProfile = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, role, full_name, email, phone')
        .eq('id', userId)
        .maybeSingle()
      if (error) {
        console.warn('fetchProfile notice:', error.message)
        return null
      }
      return data
    } catch {
      return null
    }
  }

  useEffect(() => {
    // Check if demo user is set for sandbox browser testing
    const demoUser = localStorage.getItem('gograb_demo_user')
    if (demoUser) {
      try {
        const parsed = JSON.parse(demoUser)
        setUser(parsed.user)
        setProfile(parsed.profile)
        setLoading(false)
        return
      } catch {}
    }

    // Get initial session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        const p = await fetchProfile(session.user.id)
        setProfile(p)
      } else {
        setProfile(null)
      }
      setLoading(false)
    })

    // Subscribe to auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setUser(session?.user ?? null)
        if (session?.user) {
          const p = await fetchProfile(session.user.id)
          setProfile(p)
        } else {
          setProfile(null)
        }
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
  }

  // Trusted database role strictly from profile record (never editable from client metadata)
  const currentRole = profile?.role ?? null

  const value = {
    user,
    profile,
    loading,
    role: currentRole,
    isCustomer: currentRole === 'customer',
    isVendor:   currentRole === 'vendor',
    signOut,
    refreshProfile: async () => {
      if (user) {
        const p = await fetchProfile(user.id)
        setProfile(p)
        return p
      }
      return null
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
