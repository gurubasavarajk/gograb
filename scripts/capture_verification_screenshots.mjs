import puppeteer from 'puppeteer-core';
import path from 'path';

const ARTIFACT_DIR = 'C:\\Users\\K Gurubasavaraj\\.gemini\\antigravity-ide\\brain\\6c4ab6ee-8658-450e-9d60-82384d471ace';
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const BASE_URL = 'http://localhost:5173';

const VIEWPORTS = [
  { name: '1440', width: 1440, height: 900 },
  { name: '1024', width: 1024, height: 768 },
  { name: '768',  width: 768,  height: 1024 },
  { name: '375',  width: 375,  height: 812 },
];

async function run() {
  console.log('Launching Microsoft Edge via puppeteer-core...');
  const browser = await puppeteer.launch({
    executablePath: EDGE_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  const page = await browser.newPage();

  // Helper to authenticate customer
  const loginCustomer = async () => {
    await page.evaluate(() => {
      localStorage.setItem('gograb_demo_user', JSON.stringify({
        user: { id: '33333333-3333-3333-3333-333333333333', email: 'amit@customer.com' },
        profile: { id: '33333333-3333-3333-3333-333333333333', full_name: 'Amit Kumar', role: 'customer' }
      }));
    });
  };

  // Helper to authenticate vendor
  const loginVendor = async () => {
    await page.evaluate(() => {
      localStorage.setItem('gograb_demo_user', JSON.stringify({
        user: { id: '11111111-1111-1111-1111-111111111111', email: 'ravi@elec.com' },
        profile: { id: '11111111-1111-1111-1111-111111111111', full_name: 'Ravi Electronics', role: 'vendor' }
      }));
    });
  };

  // 1. Home Page at all 4 responsive sizes (Wait for empty state to resolve)
  console.log('--- 1. Capturing Home Page at 4 screen sizes ---');
  for (const vp of VIEWPORTS) {
    await page.setViewport({ width: vp.width, height: vp.height });
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle0', timeout: 15000 });
    // Wait for Supabase query to settle so empty state displays
    await new Promise((r) => setTimeout(r, 1600));
    const filename = `screenshot_home_${vp.name}.png`;
    await page.screenshot({ path: path.join(ARTIFACT_DIR, filename), fullPage: false });
    console.log(`Saved ${filename}`);
  }

  // 2. Shopping Cart Empty State (at 1440px and 375px)
  console.log('--- 2. Capturing Cart Empty State ---');
  await loginCustomer();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${BASE_URL}/cart`, { waitUntil: 'networkidle0', timeout: 15000 });
  await new Promise((r) => setTimeout(r, 1600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_cart_1440.png'), fullPage: false });
  console.log('Saved screenshot_cart_1440.png');

  await page.setViewport({ width: 375, height: 812 });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_cart_375.png'), fullPage: false });
  console.log('Saved screenshot_cart_375.png');

  // 3. Checkout Empty State
  console.log('--- 3. Capturing Checkout Empty State ---');
  await loginCustomer();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${BASE_URL}/checkout`, { waitUntil: 'networkidle0', timeout: 15000 });
  await new Promise((r) => setTimeout(r, 1600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_checkout_1440.png'), fullPage: false });
  console.log('Saved screenshot_checkout_1440.png');

  // 4. Product Detail (Product Not Found Empty State)
  console.log('--- 4. Capturing Product Detail Empty State ---');
  await page.goto(`${BASE_URL}/products/non-existent-product-id`, { waitUntil: 'networkidle0', timeout: 15000 });
  await new Promise((r) => setTimeout(r, 1600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_product_detail_1440.png'), fullPage: false });
  console.log('Saved screenshot_product_detail_1440.png');

  // 5. Customer Wishlist Empty State
  console.log('--- 5. Capturing Customer Wishlist Empty State ---');
  await loginCustomer();
  await page.goto(`${BASE_URL}/wishlist`, { waitUntil: 'networkidle0', timeout: 15000 });
  await new Promise((r) => setTimeout(r, 1600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_wishlist_1440.png'), fullPage: false });
  console.log('Saved screenshot_wishlist_1440.png');

  // 6. Customer Order History Empty State
  console.log('--- 6. Capturing Customer Order History Empty State ---');
  await page.goto(`${BASE_URL}/customer/orders`, { waitUntil: 'networkidle0', timeout: 15000 });
  await new Promise((r) => setTimeout(r, 1600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_orders_1440.png'), fullPage: false });
  console.log('Saved screenshot_orders_1440.png');

  // 7. Vendor Dashboard (Empty State: Add first product)
  console.log('--- 7. Capturing Vendor Dashboard Empty State ---');
  await loginVendor();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${BASE_URL}/vendor/dashboard`, { waitUntil: 'networkidle0', timeout: 15000 });
  await new Promise((r) => setTimeout(r, 1600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_vendor_dashboard_1440.png'), fullPage: false });
  console.log('Saved screenshot_vendor_dashboard_1440.png');

  await page.setViewport({ width: 375, height: 812 });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_vendor_dashboard_375.png'), fullPage: false });
  console.log('Saved screenshot_vendor_dashboard_375.png');

  // 8. Vendor Products (Empty State)
  console.log('--- 8. Capturing Vendor Products Empty State ---');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${BASE_URL}/vendor/products`, { waitUntil: 'networkidle0', timeout: 15000 });
  await new Promise((r) => setTimeout(r, 1600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_vendor_products_1440.png'), fullPage: false });
  console.log('Saved screenshot_vendor_products_1440.png');

  // 9. Vendor Add Product Form
  console.log('--- 9. Capturing Vendor Add Product Form ---');
  await page.goto(`${BASE_URL}/vendor/products/add`, { waitUntil: 'networkidle0', timeout: 15000 });
  await new Promise((r) => setTimeout(r, 1600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_vendor_add_product_1440.png'), fullPage: false });
  console.log('Saved screenshot_vendor_add_product_1440.png');

  // 10. Hyperlocal Discovery (/shops) with Map & Distance Sorter
  console.log('--- 10. Capturing Local Shops Discovery & Map ---');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${BASE_URL}/shops`, { waitUntil: 'networkidle0', timeout: 15000 });
  await new Promise((r) => setTimeout(r, 1600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_local_shops_1440.png'), fullPage: false });
  console.log('Saved screenshot_local_shops_1440.png');

  await page.setViewport({ width: 375, height: 812 });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_local_shops_375.png'), fullPage: false });
  console.log('Saved screenshot_local_shops_375.png');

  // 11. Customer Login Page
  console.log('--- 11. Capturing Customer Login Page ---');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${BASE_URL}/customer/login`, { waitUntil: 'networkidle0', timeout: 15000 });
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_customer_login_1440.png'), fullPage: false });
  console.log('Saved screenshot_customer_login_1440.png');

  // 12. Vendor Signup Page
  console.log('--- 12. Capturing Vendor Signup Page ---');
  await page.goto(`${BASE_URL}/vendor/signup`, { waitUntil: 'networkidle0', timeout: 15000 });
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_vendor_signup_1440.png'), fullPage: false });
  console.log('Saved screenshot_vendor_signup_1440.png');

  // 13. Admin Trust & Verification Console
  console.log('--- 13. Capturing Admin Verifications Console ---');
  await page.goto(`${BASE_URL}/admin/verifications`, { waitUntil: 'networkidle0', timeout: 15000 });
  await new Promise((r) => setTimeout(r, 1600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_admin_verifications_1440.png'), fullPage: false });
  console.log('Saved screenshot_admin_verifications_1440.png');

  // 14. Public Shop Storefront (/shop/demo-store)
  console.log('--- 14. Capturing Shop Storefront ---');
  await page.goto(`${BASE_URL}/shop/mysore-heritage-silks`, { waitUntil: 'networkidle0', timeout: 15000 });
  await new Promise((r) => setTimeout(r, 1600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_storefront_1440.png'), fullPage: false });
  console.log('Saved screenshot_storefront_1440.png');

  await page.setViewport({ width: 375, height: 812 });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_storefront_375.png'), fullPage: false });
  console.log('Saved screenshot_storefront_375.png');

  // 15. Vendor Storefront Editor (/vendor/storefront)
  console.log('--- 15. Capturing Vendor Storefront Editor ---');
  await loginVendor();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${BASE_URL}/vendor/storefront`, { waitUntil: 'networkidle0', timeout: 15000 });
  await new Promise((r) => setTimeout(r, 1600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_storefront_editor_1440.png'), fullPage: false });
  console.log('Saved screenshot_storefront_editor_1440.png');

  // 16. Vendor Inventory Management (/vendor/inventory)
  console.log('--- 16. Capturing Vendor Inventory ---');
  await page.goto(`${BASE_URL}/vendor/inventory`, { waitUntil: 'networkidle0', timeout: 15000 });
  await new Promise((r) => setTimeout(r, 1600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_vendor_inventory_1440.png'), fullPage: false });
  console.log('Saved screenshot_vendor_inventory_1440.png');

  // 17. Vendor Analytics (/vendor/analytics)
  console.log('--- 17. Capturing Vendor Analytics ---');
  await page.goto(`${BASE_URL}/vendor/analytics`, { waitUntil: 'networkidle0', timeout: 15000 });
  await new Promise((r) => setTimeout(r, 1600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_vendor_analytics_1440.png'), fullPage: false });
  console.log('Saved screenshot_vendor_analytics_1440.png');

  // 18. Vendor Inquiries (/vendor/inquiries)
  console.log('--- 18. Capturing Vendor Inquiries ---');
  await page.goto(`${BASE_URL}/vendor/inquiries`, { waitUntil: 'networkidle0', timeout: 15000 });
  await new Promise((r) => setTimeout(r, 1600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'screenshot_vendor_inquiries_1440.png'), fullPage: false });
  console.log('Saved screenshot_vendor_inquiries_1440.png');

  console.log('All verification screenshots updated successfully.');
  await browser.close();
}

run().catch((err) => {
  console.error('Screenshot capture failed:', err);
  process.exit(1);
});
