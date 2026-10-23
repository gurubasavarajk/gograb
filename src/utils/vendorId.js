/**
 * Generates a unique Vendor ID in the format VND-XXXXXX
 * where X is an alphanumeric character (uppercase).
 * This is used on the frontend as a display ID;
 * actual uniqueness is enforced by the Supabase UNIQUE constraint.
 */
export function generateVendorId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // exclude ambiguous chars
  let id = 'VND-'
  for (let i = 0; i < 6; i++) {
    id += chars[Math.floor(Math.random() * chars.length)]
  }
  return id
}
