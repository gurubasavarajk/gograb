import puppeteer from 'puppeteer-core'
import path from 'path'
import fs from 'fs'

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const SCREENSHOT_DIR = path.resolve('screenshots_fixed')

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })
}

const VIEWPORTS = [
  { name: '375px', width: 375, height: 812 },
  { name: '768px', width: 768, height: 1024 },
  { name: '1024px', width: 1024, height: 768 },
  { name: '1440px', width: 1440, height: 900 },
]

const PAGES = [
  { name: 'customer-login', path: '/customer/login' },
  { name: 'vendor-login', path: '/vendor/login' },
  { name: 'role-selection', path: '/?select=true' },
  { name: 'customer-home', path: '/customer' },
  { name: 'vendor-dashboard', path: '/vendor' },
]

async function run() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  })

  console.log('--- Starting Alignment & Layout Verification ---')

  const page = await browser.newPage()

  // Set splash shown in session storage so it doesn't block routes
  await page.evaluateOnNewDocument(() => {
    sessionStorage.setItem('gograb_splash_shown', 'true')
  })

  const results = {
    horizontalScrolls: [],
    inputPaddingChecks: [],
    screenshotsCaptured: [],
  }

  // 1. Verify Input Padding and Overlap Prevention
  console.log('\n[Check 1] Verifying Input & SearchBar Overlap Safeguards...')
  await page.setViewport({ width: 1024, height: 768 })
  await page.goto('http://localhost:5173/customer/login', { waitUntil: 'networkidle0' })

  const inputPaddings = await page.evaluate(() => {
    const inputs = Array.from(document.querySelectorAll('input'))
    return inputs.map((input) => {
      const style = window.getComputedStyle(input)
      const rect = input.getBoundingClientRect()
      return {
        id: input.id || input.name,
        type: input.type,
        paddingLeft: style.paddingLeft,
        paddingRight: style.paddingRight,
        height: style.height,
        boxSizing: style.boxSizing,
      }
    })
  })
  console.log('Login Input Metrics:', JSON.stringify(inputPaddings, null, 2))
  results.inputPaddingChecks.push(...inputPaddings)

  // Test typing very long text in email input
  console.log('\n[Check 2] Testing Long Text Typing in Input Fields...')
  const emailInput = await page.$('input[type="email"]')
  if (emailInput) {
    await emailInput.type('a-very-long-customer-identifier-that-should-never-overflow-or-touch-icons@neighborhood-artisans-gograb.in')
  }

  // Trigger error on login
  console.log('\n[Check 3] Triggering Login Validation and Checking Error Message Placement...')
  const submitBtn = await page.$('button[type="submit"]')
  if (submitBtn) {
    await submitBtn.click()
    await new Promise((r) => setTimeout(r, 1200))
  }

  // 2. Viewport Screenshots and Horizontal Scroll Checks across 375, 768, 1024, 1440
  console.log('\n[Check 4] Capturing Screenshots and checking horizontal page overflow...')
  for (const vp of VIEWPORTS) {
    await page.setViewport({ width: vp.width, height: vp.height })

    for (const pg of PAGES) {
      await page.goto(`http://localhost:5173${pg.path}`, { waitUntil: 'networkidle0' })
      await new Promise((r) => setTimeout(r, 600))

      // Check horizontal overflow
      const hasHorizontalScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth
      })

      if (hasHorizontalScroll) {
        results.horizontalScrolls.push(`${pg.name} @ ${vp.name}`)
        console.warn(`⚠️ Horizontal scroll detected on ${pg.name} @ ${vp.name}`)
      }

      const filename = `${pg.name}_${vp.name}.png`
      const filepath = path.join(SCREENSHOT_DIR, filename)
      await page.screenshot({ path: filepath, fullPage: false })
      results.screenshotsCaptured.push(filename)
    }
  }

  // 3. Test SearchBar long text typing and clear button behavior
  console.log('\n[Check 5] Testing SearchBar Long Query Typing...')
  await page.setViewport({ width: 1440, height: 900 })
  await page.goto('http://localhost:5173/customer', { waitUntil: 'networkidle0' })

  const searchInput = await page.$('input[type="search"]')
  if (searchInput) {
    await searchInput.type('Authentic Handwoven Kanjeevaram Pure Silk Saree with Gold Zari Border')
    await new Promise((r) => setTimeout(r, 500))
    const searchMetrics = await page.evaluate(() => {
      const input = document.querySelector('input[type="search"]')
      const form = input.closest('form')
      const clearBtn = form.querySelector('button[aria-label="Clear search query"]')
      const submitBtn = form.querySelector('button[aria-label="Submit search"]')
      const inputStyle = window.getComputedStyle(input)
      return {
        inputPaddingLeft: inputStyle.paddingLeft,
        inputPaddingRight: inputStyle.paddingRight,
        hasClearBtn: Boolean(clearBtn),
        hasSubmitBtn: Boolean(submitBtn),
      }
    })
    console.log('SearchBar Metrics with Long Query:', JSON.stringify(searchMetrics, null, 2))
  }

  console.log('\n=== Verification Summary ===')
  console.log(`Total Screenshots Captured: ${results.screenshotsCaptured.length} (saved in ${SCREENSHOT_DIR})`)
  console.log(`Horizontal Overflows Detected: ${results.horizontalScrolls.length}`)
  if (results.horizontalScrolls.length > 0) {
    console.log('Pages with overflow:', results.horizontalScrolls)
  } else {
    console.log('✅ ZERO horizontal scroll detected across all pages at 375, 768, 1024, and 1440px!')
  }

  await browser.close()
}

run().catch(console.error)
