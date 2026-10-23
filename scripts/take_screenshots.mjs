import puppeteer from 'puppeteer-core';
import path from 'path';

const ARTIFACT_DIR = 'C:\\Users\\K Gurubasavaraj\\.gemini\\antigravity-ide\\brain\\6c4ab6ee-8658-450e-9d60-82384d471ace';
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const BASE_URL = 'http://localhost:4173';

async function run() {
  console.log('Launching Microsoft Edge via puppeteer-core...');
  const browser = await puppeteer.launch({
    executablePath: EDGE_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  try {
    // 1. Home page
    console.log('1. Capturing Home Page...');
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle0', timeout: 15000 });
    await new Promise((r) => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_01_homepage.png'), fullPage: false });
    console.log('Saved screenshot_01_homepage.png');

    // 2. Customer Login
    console.log('2. Capturing Customer Login...');
    await page.goto(`${BASE_URL}/customer/login`, { waitUntil: 'networkidle0', timeout: 15000 });
    await new Promise((r) => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_02_customer_login.png'), fullPage: false });
    console.log('Saved screenshot_02_customer_login.png');

    // 3. Vendor Registration with VND-XXXXXX
    console.log('3. Capturing Vendor Signup...');
    await page.goto(`${BASE_URL}/vendor/signup`, { waitUntil: 'networkidle0', timeout: 15000 });
    await new Promise((r) => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_03_vendor_signup.png'), fullPage: false });
    console.log('Saved screenshot_03_vendor_signup.png');

    // 4. Product Detail (Terracotta Amphora Vase)
    console.log('4. Capturing Product Detail...');
    await page.goto(`${BASE_URL}/products/prod-01-amphora`, { waitUntil: 'networkidle0', timeout: 15000 });
    await new Promise((r) => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_04_product_detail.png'), fullPage: false });
    console.log('Saved screenshot_04_product_detail.png');

    // Inject Customer Session for Cart & Checkout
    console.log('Authenticating Demo Customer...');
    await page.evaluate(() => {
      localStorage.setItem('gograb_demo_user', JSON.stringify({
        user: { id: '33333333-3333-3333-3333-333333333333', email: 'amit@customer.com' },
        profile: { id: '33333333-3333-3333-3333-333333333333', full_name: 'Amit Kumar', role: 'customer' }
      }));
    });

    // 5. Shopping Cart
    console.log('5. Capturing Cart...');
    await page.goto(`${BASE_URL}/cart`, { waitUntil: 'networkidle0', timeout: 15000 });
    await new Promise((r) => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_05_cart.png'), fullPage: false });
    console.log('Saved screenshot_05_cart.png');

    // 6. Checkout & Cashfree Multi-Payment Engine
    console.log('6. Capturing Checkout Payment Methods...');
    await page.goto(`${BASE_URL}/checkout`, { waitUntil: 'networkidle0', timeout: 15000 });
    await new Promise((r) => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_06_checkout_payment.png'), fullPage: false });
    console.log('Saved screenshot_06_checkout_payment.png');

    // Inject Vendor Session for Vendor Dashboard & Fulfillment Queue
    console.log('Authenticating Demo Vendor...');
    await page.evaluate(() => {
      localStorage.setItem('gograb_demo_user', JSON.stringify({
        user: { id: '11111111-1111-1111-1111-111111111111', email: 'ravi@elec.com' },
        profile: { id: '11111111-1111-1111-1111-111111111111', full_name: 'Ravi Shankar', role: 'vendor' }
      }));
    });

    // 7. Vendor Dashboard
    console.log('7. Capturing Vendor Dashboard...');
    await page.goto(`${BASE_URL}/vendor/dashboard`, { waitUntil: 'networkidle0', timeout: 15000 });
    await new Promise((r) => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_07_vendor_dashboard.png'), fullPage: false });
    console.log('Saved screenshot_07_vendor_dashboard.png');

    // 8. Vendor Products
    console.log('8. Capturing Vendor Products...');
    await page.goto(`${BASE_URL}/vendor/products`, { waitUntil: 'networkidle0', timeout: 15000 });
    await new Promise((r) => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_08_vendor_products.png'), fullPage: false });
    console.log('Saved screenshot_08_vendor_products.png');

    // 9. Vendor Orders Fulfillment
    console.log('9. Capturing Vendor Orders Fulfillment Queue...');
    await page.goto(`${BASE_URL}/vendor/orders`, { waitUntil: 'networkidle0', timeout: 15000 });
    await new Promise((r) => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_09_vendor_orders.png'), fullPage: false });
    console.log('Saved screenshot_09_vendor_orders.png');

    console.log('All 9 production screenshots captured successfully!');
  } catch (err) {
    console.error('Error during screenshot capture:', err);
  } finally {
    await browser.close();
  }
}

run();
