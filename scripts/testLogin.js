import puppeteer from 'puppeteer-core'

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'

async function run() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  })

  const page = await browser.newPage()
  page.on('console', (msg) => console.log('BROWSER LOG:', msg.text()))
  page.on('pageerror', (err) => console.log('PAGE ERROR:', err.message))

  await page.evaluateOnNewDocument(() => {
    sessionStorage.setItem('gograb_splash_shown', 'true')
  })

  await page.goto('http://localhost:5173/customer/login', { waitUntil: 'networkidle0' })

  console.log('Finding inputs...')
  const inputs = await page.$$('input')
  console.log('Inputs found:', inputs.length)

  await inputs[0].type('customer@example.com')
  await inputs[1].type('Password123!')

  console.log('Clicking Sign in button...')
  const btn = await page.$('button[type="submit"]')
  console.log('Button found:', !!btn)

  await btn.click()
  await new Promise((r) => setTimeout(r, 2500))

  const bodyText = await page.evaluate(() => document.body.innerText)
  console.log('BODY TEXT:\n', bodyText)

  await browser.close()
}

run().catch(console.error)
