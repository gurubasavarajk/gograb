# GoGrab Design System Source of Truth (MASTER.md)

**Extracted Directly from Official Reference Images:**
- **Customer Design Reference:** `/design-reference/customer-design.png` (from https://ibb.co/Wvmt1hkf)
- **Vendor Design Reference:** `/design-reference/vendor-design.png` (from https://ibb.co/ymhZdjG5)

---

## 1. Visual Identity & Brand Philosophy

GoGrab bridges India's neighborhood retail artisans (*Kiranas*, boutiques, local makers) and neighborhood shoppers through a warm, human, editorial aesthetic. It combines the tactile trust of a local neighborhood atelier with the efficiency of modern e-commerce.

---

## 2. Color Palette (Exact Reference Hex Codes)

| Role | Color Name | Hex Code | Usage |
| :--- | :--- | :--- | :--- |
| **Primary Brand** | Forest Green | `#254336` | Primary action buttons, active navigation headers, dark drawer background, brand logos |
| **Secondary Brand** | Sage Green | `#6B8F71` | Secondary accents, progress timelines, rating stars, subtle borders |
| **Active Nav Tint** | Light Sage Pill | `#DDE5DE` / `#CBD8CD` | Vendor active sidebar menu item background |
| **Canvas Background** | Warm Cream / Off-White | `#F5F6F2` | Global background for customer and vendor portals |
| **Card Surface** | Pure White | `#FFFFFF` | Product cards, summary KPI cards, dashboard modules |
| **Accent / Tag** | Peach / Blush | `#F7BBB3` | Promotional pills, seasonal badges, notification dots |
| **Earth Accent** | Warm Terracotta | `#D9A67C` | Value prop highlights, artisan craft badges |
| **Status: Pending** | Honey Ochre | `#E5A852` (Bg: `#FDF5E9`) | Order placed / payment pending |
| **Status: Delivered** | Forest Success | `#254336` (Bg: `#E8F5E9`) | Fulfilled and delivered orders |
| **Status: Shipped** | Slate Indigo | `#475569` (Bg: `#F1F5F9`) | Out for delivery / in transit |
| **Status: Low Stock** | Warm Crimson | `#DC2626` (Bg: `#FEF2F2`) | Low stock inventory alerts ($\le 5$ units) |
| **Text Primary** | Deep Charcoal | `#18241E` / `#1F2937` | High contrast editorial headings, product titles, table data |
| **Text Muted** | Forest Mist | `#5E6E65` / `#6B7280` | Subtitles, timestamps, breadcrumbs, specifications |
| **Border** | Subtle Neutral | `#E2E5DF` / `#E5E7EB` | 1px clean card and input borders |

---

## 3. Typography Hierarchy

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,400;1,600&display=swap');
```

- **Headings Font:** `Playfair Display`, Georgia, serif  
  - *Usage:* Hero title (`3rem - 4rem`), section titles (`1.75rem - 2.25rem`), product detail titles (`1.75rem - 2.25rem`), shop storefront names.
  - *Mood:* Human, warm, editorial, trustworthy, artisan craft.
- **Body & Interface Font:** `Inter`, system-ui, sans-serif  
  - *Usage:* Body text, navigation links, KPI numbers, form inputs, table data, buttons, badges.
  - *Weights:* Regular (400), Medium (500), SemiBold (600), Bold (700).

---

## 4. Layout Structure & Grid System

- **Customer-Facing Layout:**
  - **Grid:** Centered 1280px container with 8px baseline grid (`gap-4`, `gap-6`, `gap-8`).
  - **Header:** Sticky clean white/cream bar with logo, navigation links (`Home`, `Shop`, `Local Sellers`, `About`), centered search pill with location filter, and right action badges (Wishlist, Cart, Profile).
  - **Hero Section:** Split 50/50 layout: Left editorial copy with search pill + Right organic rounded image card with physical tag attachment.
  - **Value Props Bar:** 4 horizontal rounded pill cards (`rounded-full` or `rounded-2xl` with icon + title + description).
- **Vendor-Facing Layout:**
  - **Sidebar:** Fixed 240px width (`w-60`), soft cream/neutral background with active sage pill highlights (`#DDE5DE`).
  - **Top Bar:** Search input (`w-96`), notification bell, and vendor profile dropdown.
  - **Dashboard Cards:** 4-column metric summary grid, followed by split Recent Orders table (65% width) and Featured Spotlight card (35% width).

---

## 5. UI Component Specifications

### A. Buttons
- **Primary CTA (`.btn-primary`):** Background `#254336`, text `#FFFFFF`, `border-radius: 9999px` (pill) or `0.75rem` (`rounded-xl`), font weight 600. Hover: Background `#1B3127`, subtle shadow.
- **Secondary / Outline (`.btn-secondary`):** White background, 1px border `#254336` or `#E2E5DF`, text `#254336`.
- **Cart Bag Button on Product Card:** Compact square button (`h-10 w-10`), background `#254336`, white shopping bag icon, rounded corners (`rounded-lg`).

### B. Product Cards (`ProductCard`)
- **Container:** White background, 1px border `#E2E5DF`, `border-radius: 1rem` (`rounded-2xl`), overflow hidden.
- **Image:** 4:3 or square aspect ratio, rounded top corners, top-right heart wishlist button, top-left "Local" or "Same-day pickup" badge.
- **Content:** Product title (Inter SemiBold), seller link with shop icon, star rating (`★ 4.8 (124)` in `#E5A852`), bold price in INR, and quick Add-to-Cart bag button.

### C. Public Shop Storefront (`/shop/[shop-slug]`)
- **Banner:** Full-width hero banner with store photo or curated pattern.
- **Shop Profile Card:** Floating avatar/logo, store name in Playfair Display, "Verified Seller" green badge, category tags, rating and review count, follower count with "+ Follow" button.
- **Quick Action Bar:** "Chat on WhatsApp" (prefilled text), "Call Store", "Get Directions", "Share Shop" (WhatsApp, Facebook, Copy Link).
- **Store Hours & Delivery Policy:** Open now indicator, home delivery radius (e.g. 5 km), minimum order, and "In-store pickup available today".
- **Product Catalog Tabs:** Search within shop, category tabs, and product card grid.
- **Empty State:** Clean illustrated card: *"This shop has not added products yet"*.

### D. Step-Based Checkout
- 4-step progress stepper: `1. Cart` $\rightarrow$ `2. Delivery` $\rightarrow$ `3. Payment` $\rightarrow$ `4. Confirmation`.
- Delivery Method Toggle: "Deliver to my address" vs "In-Store Pickup".

### E. Inventory Management & Variant Matrix
- Stock badge with live status:
  - In Stock: Green dot (`#254336` / `#22C55E`) + *"In Stock"*
  - Low Stock: Amber/Red dot (`#DC2626`) + *"Low Stock (< 5 left)"*
  - Out of Stock: Disabled button + *"Out of Stock"*
- Stock history log table: Timestamp, change ($\pm N$), reason ("Order Placed", "Restock", "Cancellation Return"), and actor.

---

## 6. Items Not Explicitly Shown in References ("Unclear") & Resolution

1. **Storefront Live Editor (`/vendor/storefront`):**
   - *Status:* Unclear from reference images (images show the public customer view of storefront and standard vendor dashboard).
   - *Resolution:* We will implement a responsive two-column live editor: Left column contains form controls (banner upload, store bio, operating hours, delivery radius, WhatsApp number, custom slug); Right column renders an instant live iframe/card preview using the exact customer storefront styles.
2. **Variant Matrix Interface:**
   - *Status:* Unclear from reference images (cards show single SKU stock).
   - *Resolution:* Add a clean variant table (Size, Color, Weight, Stock, Price delta) inside the product form and detail page, maintaining the clean `#254336` and `#E2E5DF` aesthetic.
3. **Compare Options Modal / Page:**
   - *Status:* Mentioned in key features list of customer reference, but page layout not pictured.
   - *Resolution:* We will implement both the bottom docked drawer and a full side-by-side comparison view comparing up to 3 products plus a *"Same product at nearby shops"* pricing and distance comparison widget.
