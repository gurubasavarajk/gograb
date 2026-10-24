import { createClient } from '@supabase/supabase-js'

// Normalize URL: remove any trailing slashes or accidentally appended /rest/v1
const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim()
const supabaseUrl =
  rawUrl.replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '') || 'https://mock-gograb.supabase.co'

const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()
const isPostgresUrl = rawKey.startsWith('postgres://') || rawKey.startsWith('postgresql://')
const isJwt = rawKey.startsWith('ey') && rawKey.split('.').length >= 3

const fallbackMockKey =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1vY2siLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYwMDAwMDAwMCwiZXhwIjoxOTAwMDAwMDAwfQ.mock-signature'

// If the key is a postgres connection string or empty, fallback to mock JWT for client init to prevent instant runtime throw
const supabaseAnonKey = isPostgresUrl || !rawKey ? fallbackMockKey : rawKey

export function getSupabaseConfigStatus() {
  if (isPostgresUrl) {
    return {
      valid: false,
      error:
        'Invalid Supabase API Key: Your .env file contains a PostgreSQL connection string instead of the Supabase publishable "anon" JWT key (starts with "ey..."). Please copy the "anon" public key from Supabase Dashboard → Project Settings → API.',
    }
  }
  if (!rawKey) {
    return {
      valid: false,
      error:
        'Supabase Anon Key is missing. Please set VITE_SUPABASE_ANON_KEY in your .env file with the anon public key from Supabase Dashboard → Project Settings → API.',
    }
  }
  return { valid: true, error: null }
}

if (isPostgresUrl) {
  console.error(
    '❌ [GoGrab Config Error] VITE_SUPABASE_ANON_KEY in .env is configured with a PostgreSQL connection string instead of the Supabase Anon JWT key.\n' +
      'To fix this: go to your Supabase Dashboard -> Project Settings -> API, copy the "anon" public key (starts with "eyJ..."), and paste it into .env as VITE_SUPABASE_ANON_KEY.'
  )
} else if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
  console.warn(
    '⚠️ Supabase environment variables are using sandbox mock defaults.\n' +
      'To connect your live database, fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env'
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
})
