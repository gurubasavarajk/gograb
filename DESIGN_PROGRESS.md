# Go Grab — UI/UX Redesign Progress Checklist

**Branch:** `ui-redesign`  
**Brand Identity:** Go Grab ("Start Local. Shop Across India.")  
**Design Reference:** `/design-reference/customer-design.png` & `/design-reference/vendor-design.png`  
**Palette:** Forest Green (`#254336`), Sage Green (`#6B8F71`), Cream (`#E8E0CC`), Page Background (`#F4F1E8`), Card Surface (`#FAF8F2`), Borders (`#E2DCCB`), Coral/Rose (`#F78B83`), Amber (`#D9A467`), Ink Text (`#1F2A24`), Muted Text (`#6B7A70`).  
**Typography:** `Playfair Display` (Headings, titles, hero) + `Inter` (Body, UI, inputs, numbers).

---

## Phase 1: Tokens, Theme, Fonts, Logo, Master Spec & Component Library (COMPLETED)
- [x] Self-hosted font imports (`@fontsource/playfair-display`, `@fontsource/inter`)
- [x] Complete CSS tokens & Tailwind theme update (`tailwind.config.js`, `src/index.css`)
- [x] Update `design-system/MASTER.md` as source of truth
- [x] Botanical line-art SVG decorations & placeholders (`BotanicalIllustration.jsx`, `ImagePlaceholder.jsx`)
- [x] Brand Logo Component (`GoGrabLogo.jsx`) with pin + leaf emblem and Playfair Display wordmark
- [x] Base UI Components (`src/components/ui/`):
  - [x] `Button` (primary forest green, secondary outline, ghost, icon variants)
  - [x] `IconButton` (round, cream background, forest green icon)
  - [x] `Input` (12px radius, cream/card surface, sage focus ring)
  - [x] `Select` (styled custom select with chevron)
  - [x] `Checkbox` & `Radio` & `Toggle`
  - [x] `Textarea`
  - [x] `Pill` / `StatusBadge` (Pending, Confirmed, Shipped, Delivered, Cancelled, Low Stock, Made to Order)
  - [x] `Tabs` with count badges
  - [x] `SearchBar` (full pill shape with round forest green search button)
  - [x] `QuantityStepper`
  - [x] `RatingStars`
  - [x] `ProductCard` (cream/card surface, botanical placeholder, heart button, cart button, price)
  - [x] `ShopCard` (banner, logo, seller name, location, delivery badge)
  - [x] `CategoryCard` (illustrated tile, label, 6 core categories)
  - [x] `StatCard` (icon chip, label, value, trend badge)
  - [x] `DataTable` and `OrderRow`
  - [x] `StepperProgress` (Cart -> Delivery -> Payment -> Confirmation)
  - [x] `Timeline` (Order timeline tracking)
  - [x] `Modal` and `Drawer` (slide-over on mobile)
  - [x] `DropdownMenu`
  - [x] `Avatar`
  - [x] `Breadcrumbs`
  - [x] `Pagination`
  - [x] `EmptyState` (botanical line-art illustration + warm message + CTA)
  - [x] `Skeleton` variants (card, grid, table, text, detail)
  - [x] `DateRangePicker`
  - [x] Charts (`LineChart`, `DonutChart`, `BarChart` in forest green/sage/cream palette)
- [x] `/design-preview` page listing all components for visual verification

---

## Phase 2: Splash, Role Selection, Auth & Onboarding (COMPLETED)
- [x] Full-screen Splash screen (forest green, cream pin-leaf draw-in, Playfair wordmark, tagline)
- [x] Role Selection Screen (`/`) (cream canvas, botanical corner leaves, Customer vs Vendor cards)
- [x] Customer Login & Signup (`/customer/login`, `/customer/signup`) (two-column desktop, green botanical panel)
- [x] Vendor Login & Signup (`/vendor/login`, `/vendor/signup`) (two-column desktop with vendor benefits)
- [x] Forgot & Reset Password pages
- [x] Vendor Onboarding Wizard (`/vendor/onboarding`) (step progress bar, store identity, fulfillment, QR standee)

---

## Phase 3: Customer Shell, Home, Product Listing, Details & Directory (COMPLETED)
- [x] Customer Shell (Sticky cream header with logo + "Local. Together.", nav, pill search, cart badge; botanical footer; mobile bottom tab bar)
- [x] Customer Home (`/customer`):
  - [x] Large rounded Hero card with soft green-cream gradient, botanical art, Playfair headline
  - [x] 4 Feature strips with round sage icon chips
  - [x] "Shop by Category" row of 6 large rounded cards + "View All"
  - [x] Clean empty states for Popular, New, Recommended, Nearby
- [x] Product Listing (`/products`, `/customer` catalog):
  - [x] Left filter sidebar (Category radio list, Price ranges, Fulfillment, Location, Verified seller toggle)
  - [x] Mobile filter bottom drawer
  - [x] Sort dropdown & product grid
- [x] Product Detail (`/products/:id`):
  - [x] Thumbnail strip + main image with zoom
  - [x] Seller chip with avatar and "Local Seller" tag
  - [x] Price, short description, 3 icon info rows (Fulfilment, Delivery radius, Pickup)
  - [x] Quantity stepper, primary "Add to Cart", heart button, "You may also like"
  - [x] Mobile sticky bottom bar
- [x] Local Sellers Directory & Shop Storefront (`/shops`, `/shop/:slug`):
  - [x] Shop banner, logo, verification, rating, WhatsApp/Call buttons, tabs

---

## Phase 4: Cart, Checkout, Tracking, Profile, Search, Compare & Errors (COMPLETED)
- [x] Cart Page (`/cart`): 4-step stepper, items with stepper/delete, delivery details card, order summary
- [x] Checkout Page (`/checkout`): address selector, delivery date/time, Cashfree payment method cards
- [x] Order Tracking Page (`/orders/:id`): timeline, invoice modal, items list, local thank-you card
- [x] Profile & Order History (`/customer/dashboard`, `/orders`): left menu, orders list with pills, wishlist
- [x] Wishlist Page (`/wishlist`)
- [x] Search Results Page (with smart fallback states)
- [x] Compare Products Page (`/compare`)
- [x] Access Denied (`/access-denied`) & 404 Pages

---

## Phase 5: Vendor Shell, Dashboard, Orders, Products & Product Form (COMPLETED)
- [x] Vendor Shell (darker beige sidebar, logo + "Vendor Portal", active sage tint, top bar with pill search)
- [x] Vendor Dashboard (`/vendor/dashboard`):
  - [x] Welcome banner with real name & setup checklist
  - [x] 4 StatCards (Total Sales, Total Orders, Low Stock, Pending Orders)
  - [x] Recent Orders table & "Grow your store" tip card
- [x] Orders Management (`/vendor/orders`):
  - [x] Status tabs with counts, date picker, search, order rows, status action drawer
- [x] Products Management (`/vendor/products`):
  - [x] Product cards with stock pills (In Stock, Low Stock, Out of Stock, Made to Order)
  - [x] Two-column Add/Edit product form with image gallery and inventory mode selector

---

## Phase 6: Inventory, Analytics, Messages, Reviews & Settings (COMPLETED)
- [x] Inventory Management (`/vendor/inventory`): stock table, adjust modal, movement log timeline
- [x] Vendor Analytics (`/vendor/analytics`): KPI cards, Sales Overview line chart, Order Status donut, Top products
- [x] Vendor Inquiries / Messages (`/vendor/inquiries`): 2-column list & chat-style view, WhatsApp reply
- [x] Vendor Storefront Editor & Settings (`/vendor/storefront`, `/vendor/settings`): branding, delivery radius, QR standee, customer reviews with reply box

---

## Phase 7: Polish, Accessibility, Lighthouse & Final Verification (COMPLETED)
- [x] Mobile responsiveness pass (375px, 768px, 1024px, 1440px)
- [x] Accessibility pass (4.5:1 contrast, visible focus rings, aria-labels, reduced motion)
- [x] Zero database rows audit (clean empty states everywhere, skeleton loaders)
- [x] Full test suite execution (`npm test` & `npm run build` - 68 tests passing, clean Vite production build)
