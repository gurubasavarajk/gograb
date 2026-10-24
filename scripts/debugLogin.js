import puppeteer from 'puppeteer-core'

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'

async function run() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  })

  const page = await browser.newPage()
  page.on('console', (msg) => console.log('PAGE LOG:', msg.type(), msg.text()))
  page.on('pageerror', (err) => console.log('PAGE UNCAUGHT ERROR:', err.message))
  page.on('requestfailed', (req) => console.log('REQ FAILED:', req.url(), req.failure()?.errorText))
  page.on('response', (res) => {
    if (res.url().includes('supabase') || res.status() >= 400) {
      console.log('HTTP RESPONSE:', res.status(), res.url())
    }
  })

  await page.evaluateOnNewDocument(() => {
    sessionStorage.setItem('gograb_splash_shown', 'true')
  })

  await page.goto('http://localhost:5173/customer/login', { waitUntil: 'networkidle0' })

  console.log('Evaluating form state...')
  const formDetails = await page.evaluate(() => {
    const form = document.querySelector('form')
    const button = document.querySelector('button[type="submit"]')
    const inputs = Array.from(document.querySelectorAll('input')).map(i => ({
      name: i.name,
      type: i.type,
      id: i.id,
      value: i.value,
    }))
    return {
      hasForm: !!form,
      buttonText: button?.innerText,
      buttonDisabled: button?.disabled,
      inputs,
    }
  })
  console.log('Form details:', JSON.stringify(formDetails, null, 2))

  console.log('--- Testing Customer Login ---')
  await page.goto('http://localhost:5173/customer/login', { waitUntil: 'networkidle0' })
  await page.type('input[type="email"]', 'customer@example.com')
  await page.type('input[type="password"]', 'Password123!')
  await page.click('button[type="submit"]')
  await new Promise(r => setTimeout(r, 1500))

  const customerErrors = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('[class*="border-[#F78B83]"], [class*="text-[#C53030]"]')).map(el => el.innerText.trim()).filter(Boolean)
  })
  console.log('Customer Login Error Output:', customerErrors)

  console.log('--- Testing Vendor Login ---')
  await page.goto('http://localhost:5173/vendor/login', { waitUntil: 'networkidle0' })
  await page.type('input[type="email"]', 'vendor@example.com')
  await page.type('input[type="password"]', 'Password123!')
  await page.click('button[type="submit"]')
  await new Promise(r => setTimeout(r, 1500))

  const vendorErrors = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('[class*="border-[#F78B83]"], [class*="text-[#C53030]"]')).map(el => el.innerText.trim()).filter(Boolean)
  })
  console.log('Vendor Login Error Output:', vendorErrors)

  await browser.close()
}

run().catch(console.error)
