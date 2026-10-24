import puppeteer from 'puppeteer-core'
import fs from 'fs'
import path from 'path'

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const SCREENSHOT_DIR = path.resolve('./screenshots')

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })
}

const VIEWPORTS = [
  { name: '1440px', width: 1440, height: 900 },
  { name: '1024px', width: 1024, height: 768 },
  { name: '768px',  width: 768,  height: 1024 },
  { name: '375px',  width: 375,  height: 812 },
]

const PAGES = [
  { name: 'role-selection', url: 'http://localhost:5173/?select=true' },
  { name: 'customer-home',  url: 'http://localhost:5173/customer' },
  { name: 'local-shops',    url: 'http://localhost:5173/shops' },
  { name: 'cart',           url: 'http://localhost:5173/cart' },
  { name: 'customer-login', url: 'http://localhost:5173/customer/login' },
  { name: 'vendor-login',   url: 'http://localhost:5173/vendor/login' },
  { name: 'vendor-dashboard', url: 'http://localhost:5173/vendor/dashboard' },
  { name: 'vendor-orders',    url: 'http://localhost:5173/vendor/orders' },
  { name: 'vendor-products',  url: 'http://localhost:5173/vendor/products' },
  { name: 'vendor-inventory', url: 'http://localhost:5173/vendor/inventory' },
  { name: 'vendor-analytics', url: 'http://localhost:5173/vendor/analytics' },
  { name: 'design-preview', url: 'http://localhost:5173/design-preview' },
]

async function run() {
  console.log(`Starting headless Chrome from ${CHROME_PATH}...`)
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  })

  const page = await browser.newPage()

  // Bypass splash screen after first load so page content renders immediately
  await page.evaluateOnNewDocument(() => {
    sessionStorage.setItem('gograb_splash_shown', 'true')
  })

  for (const vp of VIEWPORTS) {
    console.log(`\nTesting viewport: ${vp.name} (${vp.width}x${vp.height})`)
    await page.setViewport({ width: vp.width, height: vp.height })

    for (const p of PAGES) {
      try {
        console.log(`  Visiting ${p.name} (${p.url})...`)
        await page.goto(p.url, { waitUntil: 'networkidle0', timeout: 15000 })
        await new Promise((r) => setTimeout(r, 1200))

        const filename = `${p.name}-${vp.name}.png`
        const filePath = path.join(SCREENSHOT_DIR, filename)
        await page.screenshot({ path: filePath, fullPage: false })
        console.log(`  ✓ Saved: screenshots/${filename}`)
      } catch (err) {
        console.error(`  ✗ Error visiting ${p.name}:`, err.message)
      }
    }
  }

  await browser.close()
  console.log('\nAll screenshots captured successfully in /screenshots directory!')
}

run().catch((err) => {
  console.error('Fatal error during capture:', err)
  process.exit(1)
})
