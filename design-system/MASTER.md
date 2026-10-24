# Go Grab — Design System Master Specification (MASTER.md)

**Project:** Go Grab  
**Tagline:** "Start Local. Shop Across India."  
**Subline (Customer Header):** "Local. Together."  
**Subtitle (Vendor Sidebar):** "Vendor Portal"  
**Source of Truth:** `/design-reference/customer-design.png` & `/design-reference/vendor-design.png`

---

## 1. Color Palette Tokens

| Token Name | CSS Variable | Hex Code | Purpose / Usage |
|:---|:---|:---|:---|
| **Forest Green (Primary)** | `--color-forest` | `#254336` | Primary action buttons, active tab indicators, header accents, brand logos, splash background |
| **Sage Green (Secondary)** | `--color-sage` | `#6B8F71` | Secondary icon chips, highlights, active sidebar tint (`#6B8F71`/15), rating stars, progress indicators |
| **Cream** | `--color-cream` | `#E8E0CC` | Accent surfaces, chip backgrounds, icon button backgrounds, category pill containers |
| **Page Background** | `--color-bg-page` | `#F4F1E8` | Warm organic canvas background across all customer and vendor views |
| **Card Surface** | `--color-card-surface` | `#FAF8F2` | Clean elevated card surfaces, modal sheets, product cards, KPI modules |
| **Borders** | `--color-border-subtle` | `#E2DCCB` | 1px delicate neutral borders for cards, inputs, and section dividers |
| **Coral / Rose** | `--color-coral` | `#F78B83` | Wishlist heart badges, urgency highlights, subtle seasonal badges |
| **Amber** | `--color-amber` | `#D9A467` | Pending order status pills, cautionary alerts, rating stars |
| **Ink Text (Primary)** | `--color-ink` | `#1F2A24` | Primary high-contrast text, headings, data values, table cell copy |
| **Muted Text (Secondary)** | `--color-muted` | `#6B7A70` | Secondary copy, metadata, timestamps, subtitles, breadcrumb items |

### Status Pill Palette
- **Pending:** Amber (`bg-[#D9A467]/15 text-[#9E652A] border border-[#D9A467]/30`)
- **Confirmed / In Stock / Completed / Delivered:** Forest Green (`bg-[#254336]/10 text-[#254336] border border-[#254336]/20`)
- **Shipped:** Slate Blue (`bg-[#475569]/15 text-[#334155] border border-[#475569]/20`)
- **Cancelled / Low Stock / Out of Stock:** Coral / Warm Red (`bg-[#F78B83]/20 text-[#C53030] border border-[#F78B83]/30`)
- **Draft:** Grey (`bg-stone-200/60 text-stone-700 border border-stone-300`)
- **Out for Delivery:** Sage Green (`bg-[#6B8F71]/20 text-[#2D5233] border border-[#6B8F71]/30`)

---

## 2. Typography

- **Headings & Editorial Display:** `Playfair Display`, Georgia, serif
  - *Weights:* SemiBold (600), Bold (700)
  - *Usage:* Page titles, hero headlines, section headings, hero prices, brand wordmark.
- **Body & Interface:** `Inter`, system-ui, sans-serif
  - *Weights:* Regular (400), Medium (500), SemiBold (600), Bold (700)
  - *Usage:* Body text, navigation, inputs, table copy, button labels, badge text, numbers.

---

## 3. Shape, Depth & Elevation

- **Card Radius:** `16px` (`rounded-2xl` / `rounded-[16px]`)
- **Button & Input Radius:** `12px` (`rounded-xl` / `rounded-[12px]`)
- **Search Bars & Filter Chips:** Fully pill-shaped (`rounded-full`)
- **Shadow:** `0 2px 12px rgba(37, 67, 54, 0.06)` (Soft organic shadow)
- **Card Hover:** `transform: translateY(-2px); box-shadow: 0 8px 24px rgba(37, 67, 54, 0.12);`
- **Borders:** `1px solid #E2DCCB`
- **Container Max-Width:** `1280px` (`max-w-[1280px] mx-auto px-4 sm:px-6`)
- **Grid Baseline:** `8px` spacing increments (`gap-2`, `gap-4`, `gap-6`, `gap-8`)

---

## 4. Brand Components

- **Logo (`GoGrabLogo`):** Map pin containing a botanical leaf in Forest Green (`#254336`) with Playfair Display wordmark.
- **Customer Header:** Logo + "Go Grab" + subline "Local. Together."
- **Vendor Sidebar:** Logo + "Go Grab" + subtitle "Vendor Portal"
- **Tagline:** "Start Local. Shop Across India."
- **Botanical Line-Art:** Light vector leaf line-art illustrated in the green palette on cream/sage tiles for empty image slots, empty states, hero corners, and confirmation cards.

---

## 5. Fixed Categories Configuration

```javascript
export const FIXED_CATEGORIES = [
  'Flowers & Gifts',
  'Handicrafts',
  'Fashion',
  'Food & Sweets',
  'Home & Decor',
  'Groceries',
  'Beauty & Care',
  'Electronics',
  'Books & Stationery',
]
```

---

## 6. Zero Database Rows Architecture
- Zero seed, mock, or hardcoded product/vendor rows in database or frontend.
- Every page and view implements a dedicated botanical empty state and skeleton loaders during fetch states.
