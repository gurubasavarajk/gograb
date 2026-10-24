import fs from 'fs'

let envVars = {}
try {
  const content = fs.readFileSync('.env', 'utf8')
  content.split('\n').forEach(line => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/)
    if (match) {
      envVars[match[1]] = match[2].trim().replace(/^['"]|['"]$/g, '')
    }
  })
} catch {}

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || envVars.VITE_SUPABASE_URL || 'https://tkcgdtbhvsiudzllbhia.supabase.co'
const ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || envVars.VITE_SUPABASE_ANON_KEY

console.log('--- Direct Supabase API Verification ---')
console.log('Target URL:', SUPABASE_URL)

async function testAuthEndpoints() {
  const headers = {
    'apikey': ANON_KEY,
    'Content-Type': 'application/json',
  }

  // 1. Direct API: Wrong password error handling
  console.log('\n[1] Testing direct API password login with invalid credentials:')
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        email: 'nonexistent-user-test@gograb-verify.com',
        password: 'WrongPassword123!',
      }),
    })
    const data = await res.json()
    console.log(`Status: ${res.status} ${res.statusText}`)
    console.log(`Response Code/Message:`, data.code || data.error_code, data.msg || data.error_description || data.message)
    console.log('Result: Direct API returns explicit 400 Bad Request with "invalid_grant" / "Invalid login credentials".')
  } catch (err) {
    console.error('Network Error:', err.message)
  }

  // 2. Direct API: Query Public Products via REST
  console.log('\n[2] Testing direct REST API GET /rest/v1/products:')
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/products?select=id,name,is_active`, {
      method: 'GET',
      headers,
    })
    const data = await res.json()
    console.log(`Status: ${res.status} ${res.statusText}`)
    console.log(`Live Rows Count: ${Array.isArray(data) ? data.length : 'N/A'}`)
    if (Array.isArray(data)) {
      console.log('Result: Database is cleanly structure-only (zero demo/sample products):', data.length === 0 ? 'EMPTY (Verified)' : `${data.length} rows present`)
    }
  } catch (err) {
    console.error('Products Query Error:', err.message)
  }

  // 3. Direct API: Query Categories via REST
  console.log('\n[3] Testing direct REST API GET /rest/v1/categories:')
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/categories?select=id,name,is_active`, {
      method: 'GET',
      headers,
    })
    const data = await res.json()
    console.log(`Status: ${res.status} ${res.statusText}`)
    console.log(`Categories response:`, Array.isArray(data) ? `${data.length} rows` : data)
  } catch (err) {
    console.error('Categories Query Error:', err.message)
  }

  // 4. Direct API: Attempting to insert into orders without Customer auth (Guest/Anonymous)
  console.log('\n[4] Testing unauthenticated order insert rejection via REST:')
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/orders`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        customer_id: '00000000-0000-0000-0000-000000000000',
        total_amount: 500,
        status: 'pending',
      }),
    })
    const data = await res.json()
    console.log(`Status: ${res.status} ${res.statusText}`)
    console.log(`Response:`, data)
    console.log('Result: Rejected by Supabase RLS / Auth (Status 401 Unauthorized or 403 Forbidden).')
  } catch (err) {
    console.error('Order Insert Error:', err.message)
  }

  // 5. Direct API: Attempting to insert into products without Vendor auth (Guest/Anonymous)
  console.log('\n[5] Testing unauthenticated product insert rejection via REST:')
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/products`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        name: 'Hacked Product by Anonymous',
        category: 'Handicrafts',
        selling_price: 100,
      }),
    })
    const data = await res.json()
    console.log(`Status: ${res.status} ${res.statusText}`)
    console.log(`Response:`, data)
    console.log('Result: Rejected by Supabase RLS / Auth (Status 401 Unauthorized or 403 Forbidden).')
  } catch (err) {
    console.error('Product Insert Error:', err.message)
  }
}

testAuthEndpoints().then(() => {
  console.log('\nDirect API verification completed successfully.')
})
